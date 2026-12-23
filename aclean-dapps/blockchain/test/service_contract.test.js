const ServiceContract = artifacts.require("ServiceContract");

const { toBN, toWei } = web3.utils;
const PRICE = toWei("2", "ether");
const STATUS = { PENDING: "0", IN_PROGRESS: "1", COMPLETED: "2", CANCELLED: "3" };

const REFUND_DELAY_SECONDS = 14 * 24 * 60 * 60;

const sendRpc = (method, params = []) =>
  new Promise((resolve, reject) =>
    web3.currentProvider.send({ jsonrpc: "2.0", id: Date.now(), method, params }, (error, response) =>
      error || response.error ? reject(error || response.error) : resolve(response.result)
    )
  );
const increaseTime = async (seconds) => {
  await sendRpc("evm_increaseTime", [seconds]);
  await sendRpc("evm_mine");
};

const expectRevert = async (promise, reason) => {
  let error = null;
  try {
    await promise;
  } catch (caught) {
    error = caught;
  }
  assert(error, `Expected revert "${reason}" but the call succeeded`);
  assert.include(error.message, reason);
};

contract("ServiceContract", ([provider, otherProvider, customer, stranger]) => {
  let instance;

  const addService = (from, name = "Cuci AC", cost = PRICE) =>
    instance.addService("", name, "Cuci AC", "Street 5", "0812", "a@b.c", cost, { from });
  const placeOrder = (serviceId, value = PRICE, from = customer) =>
    instance.placeOrder(serviceId, { from, value });
  const contractBalance = () => web3.eth.getBalance(instance.address);
  const balanceOf = async (account) => toBN(await web3.eth.getBalance(account));
  const statusOf = async (orderId) => (await instance.getAllOrders())[orderId].status.toString();

  beforeEach(async () => {
    instance = await ServiceContract.new();
  });

  describe("services", () => {
    it("rejects a service without a name or with a zero cost", async () => {
      await expectRevert(addService(provider, ""), "Service name required");
      await expectRevert(addService(provider, "A", 0), "Cost must be greater than zero");
    });

    it("keeps IDs stable when another service is deleted", async () => {
      await addService(provider, "A");
      await addService(otherProvider, "B");

      await instance.deleteService(0, { from: provider });

      const services = await instance.getAllServices();
      assert.equal(services.length, 1);
      assert.equal(services[0].id.toString(), "1");
      assert.equal((await instance.getServiceById(1)).name, "B");
    });

    it("lists a service once after the provider deletes and re-adds one", async () => {
      await addService(provider, "A");
      await instance.deleteService(0, { from: provider });
      await addService(provider, "A2");

      const services = await instance.getAllServices();
      assert.deepEqual(services.map(({ name }) => name), ["A2"]);
    });

    it("returns only the active services of the requested owner", async () => {
      await addService(provider, "A");
      await addService(otherProvider, "B");
      await addService(provider, "C");
      await instance.deleteService(0, { from: provider });

      const services = await instance.getServices(provider);
      assert.deepEqual(services.map(({ name }) => name), ["C"]);
    });

    it("only lets the owner delete a service, and only once", async () => {
      await addService(provider);
      await expectRevert(instance.deleteService(0, { from: stranger }), "Only the owner");
      await instance.deleteService(0, { from: provider });
      await expectRevert(instance.deleteService(0, { from: provider }), "Service not available");
    });

    it("reverts for an unknown service", async () => {
      await expectRevert(instance.getServiceById(9), "Service not found");
    });
  });

  describe("placing an order", () => {
    beforeEach(() => addService(provider));

    it("requires the exact price", async () => {
      await expectRevert(placeOrder(0, 0), "Incorrect payment amount");
      await expectRevert(placeOrder(0, toWei("1", "ether")), "Incorrect payment amount");
      await expectRevert(placeOrder(0, toWei("3", "ether")), "Incorrect payment amount");
    });

    it("stores the price and provider and holds the payment", async () => {
      await placeOrder(0);

      const [order] = await instance.getAllOrders();
      assert.equal(order.user, customer);
      assert.equal(order.provider, provider);
      assert.equal(order.price.toString(), PRICE);
      assert.equal(order.status.toString(), STATUS.PENDING);
      assert.notEqual(order.createdAt.toString(), "0");
      assert.equal(await contractBalance(), PRICE);
    });

    it("rejects deleted services and ordering your own service", async () => {
      await expectRevert(placeOrder(0, PRICE, provider), "Cannot order your own service");
      await instance.deleteService(0, { from: provider });
      await expectRevert(placeOrder(0), "Service not available");
    });
  });

  describe("completing an order", () => {
    beforeEach(async () => {
      await addService(provider);
      await placeOrder(0);
    });

    it("pays the provider the full price", async () => {
      await instance.startOrder(0, { from: provider });
      const before = await balanceOf(provider);

      await instance.confirmOrder(0, { from: customer });

      assert.equal((await balanceOf(provider)).sub(before).toString(), PRICE);
      assert.equal(await contractBalance(), "0");
      assert.equal(await statusOf(0), STATUS.COMPLETED);
      assert.equal((await instance.getOrdersByStatus(STATUS.COMPLETED)).length, 1);
    });

    it("pays the original provider after the service is deleted", async () => {
      await addService(otherProvider, "B");
      await instance.startOrder(0, { from: provider });
      await instance.deleteService(0, { from: provider });
      const before = await balanceOf(provider);

      await instance.confirmOrder(0, { from: customer });

      assert.equal((await balanceOf(provider)).sub(before).toString(), PRICE);
    });

    it("enforces who can act and in which order", async () => {
      await expectRevert(instance.startOrder(0, { from: stranger }), "Only the service provider");
      await expectRevert(instance.confirmOrder(0, { from: customer }), "Order must be in progress");
      await instance.startOrder(0, { from: provider });
      await expectRevert(instance.startOrder(0, { from: provider }), "Order must be pending");
      await expectRevert(instance.confirmOrder(0, { from: stranger }), "Only the customer");
      await instance.confirmOrder(0, { from: customer });
      await expectRevert(instance.confirmOrder(0, { from: customer }), "Order must be in progress");
    });

    it("reverts for an unknown order", async () => {
      await expectRevert(instance.startOrder(9, { from: provider }), "Order not found");
    });
  });

  describe("cancelling an order", () => {
    beforeEach(async () => {
      await addService(provider);
      await placeOrder(0);
    });

    it("refunds the customer when the provider cancels a pending order", async () => {
      const before = await balanceOf(customer);

      await instance.cancelOrder(0, { from: provider });

      assert.equal((await balanceOf(customer)).sub(before).toString(), PRICE);
      assert.equal(await contractBalance(), "0");
      assert.equal(await statusOf(0), STATUS.CANCELLED);
    });

    it("lets the customer cancel only while the order is pending", async () => {
      await placeOrder(0);
      await instance.cancelOrder(0, { from: customer });
      assert.equal(await contractBalance(), PRICE);

      await instance.startOrder(1, { from: provider });
      await expectRevert(instance.cancelOrder(1, { from: customer }), "Refund not available yet");
    });

    it("refunds the customer of a started order only after the time limit", async () => {
      await instance.startOrder(0, { from: provider });
      const [order] = await instance.getAllOrders();
      const { timestamp } = await web3.eth.getBlock("latest");
      assert.equal(Number(order.refundableAt), Number(timestamp) + REFUND_DELAY_SECONDS);

      await increaseTime(REFUND_DELAY_SECONDS - 60);
      await expectRevert(instance.cancelOrder(0, { from: customer }), "Refund not available yet");

      await increaseTime(61);
      await expectRevert(instance.cancelOrder(0, { from: stranger }), "Not your order");
      await instance.cancelOrder(0, { from: customer });

      assert.equal(await contractBalance(), "0");
      assert.equal(await statusOf(0), STATUS.CANCELLED);
      await expectRevert(instance.confirmOrder(0, { from: customer }), "Order must be in progress");
    });

    it("still lets the customer confirm after the time limit", async () => {
      await instance.startOrder(0, { from: provider });
      await increaseTime(REFUND_DELAY_SECONDS + 1);

      await instance.confirmOrder(0, { from: customer });

      assert.equal(await statusOf(0), STATUS.COMPLETED);
      await expectRevert(instance.cancelOrder(0, { from: customer }), "Order already closed");
    });

    it("lets the provider refund an order in progress", async () => {
      await instance.startOrder(0, { from: provider });
      await instance.cancelOrder(0, { from: provider });
      assert.equal(await contractBalance(), "0");
    });

    it("rejects strangers and orders that are already closed", async () => {
      await expectRevert(instance.cancelOrder(0, { from: stranger }), "Not your order");
      await instance.cancelOrder(0, { from: customer });
      await expectRevert(instance.cancelOrder(0, { from: customer }), "Order already closed");
    });
  });
});
