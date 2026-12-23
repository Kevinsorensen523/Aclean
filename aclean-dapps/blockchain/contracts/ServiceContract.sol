// SPDX-License-Identifier: MIT
pragma solidity >=0.8.19;

/// @title AClean service marketplace with escrowed payments
/// @notice All prices are in wei. IDs are permanent: they never shift or get reused.
contract ServiceContract {
    enum OrderStatus {
        Pending,
        InProgress,
        Completed,
        Cancelled
    }

    struct Service {
        uint256 id;
        string logo;
        string name;
        string category;
        string addressDetail;
        string phoneNumber;
        string email;
        uint256 cost;
        address owner;
        bool isActive;
    }

    /// @dev Price and provider are copied from the service when the order is placed.
    /// `refundableAt` is 0 until the provider starts the order.
    struct Order {
        uint256 id;
        address user;
        address provider;
        uint256 serviceId;
        uint256 price;
        uint256 createdAt;
        uint256 refundableAt;
        OrderStatus status;
    }

    /// @notice How long a started order can stay unconfirmed before the customer can take a refund.
    uint256 public constant REFUND_DELAY = 14 days;

    Service[] private services;
    Order[] private orders;

    event ServiceAdded(address indexed user, uint256 indexed serviceId, string name);
    event ServiceDeleted(address indexed user, uint256 indexed serviceId, string name);
    event OrderPlaced(address indexed user, uint256 indexed serviceId, uint256 indexed orderId);
    event OrderStarted(uint256 indexed orderId);
    event OrderCompleted(uint256 indexed orderId);
    event OrderCancelled(uint256 indexed orderId);

    modifier orderExists(uint256 orderId) {
        require(orderId < orders.length, "Order not found");
        _;
    }

    function addService(
        string memory _logo,
        string memory _name,
        string memory _category,
        string memory _addressDetail,
        string memory _phoneNumber,
        string memory _email,
        uint256 _cost
    ) external {
        require(bytes(_name).length > 0, "Service name required");
        require(bytes(_category).length > 0, "Service category required");
        require(bytes(_addressDetail).length > 0, "Address required");
        require(bytes(_phoneNumber).length > 0, "Phone number required");
        require(bytes(_email).length > 0, "Email required");
        require(_cost > 0, "Cost must be greater than zero");

        uint256 serviceId = services.length;
        services.push(
            Service({
                id: serviceId,
                logo: _logo,
                name: _name,
                category: _category,
                addressDetail: _addressDetail,
                phoneNumber: _phoneNumber,
                email: _email,
                cost: _cost,
                owner: msg.sender,
                isActive: true
            })
        );
        emit ServiceAdded(msg.sender, serviceId, _name);
    }

    /// @notice Hides a service from new customers. Existing orders are not affected.
    function deleteService(uint256 serviceId) external {
        Service storage service = _activeService(serviceId);
        require(service.owner == msg.sender, "Only the owner can delete the service");

        service.isActive = false;
        emit ServiceDeleted(msg.sender, serviceId, service.name);
    }

    /// @notice Orders a service. The payment is held here until completion or cancellation.
    function placeOrder(uint256 serviceId) external payable {
        Service storage service = _activeService(serviceId);
        require(service.owner != msg.sender, "Cannot order your own service");
        require(msg.value == service.cost, "Incorrect payment amount");

        uint256 orderId = orders.length;
        orders.push(
            Order({
                id: orderId,
                user: msg.sender,
                provider: service.owner,
                serviceId: serviceId,
                price: msg.value,
                createdAt: block.timestamp,
                refundableAt: 0,
                status: OrderStatus.Pending
            })
        );
        emit OrderPlaced(msg.sender, serviceId, orderId);
    }

    function startOrder(uint256 orderId) external orderExists(orderId) {
        Order storage order = orders[orderId];
        require(order.provider == msg.sender, "Only the service provider can start the order");
        require(order.status == OrderStatus.Pending, "Order must be pending");

        order.status = OrderStatus.InProgress;
        order.refundableAt = block.timestamp + REFUND_DELAY;
        emit OrderStarted(orderId);
    }

    /// @notice The customer confirms the work is done, which pays the provider.
    function confirmOrder(uint256 orderId) external orderExists(orderId) {
        Order storage order = orders[orderId];
        require(order.user == msg.sender, "Only the customer can confirm the order");
        require(order.status == OrderStatus.InProgress, "Order must be in progress");

        // Update the state before sending ETH so a re-entrant call cannot be paid twice.
        order.status = OrderStatus.Completed;
        emit OrderCompleted(orderId);
        _sendEther(order.provider, order.price);
    }

    /// @notice Refunds the customer. Providers can cancel until the order is completed.
    /// Customers can cancel until the work starts, and again once REFUND_DELAY has passed.
    function cancelOrder(uint256 orderId) external orderExists(orderId) {
        Order storage order = orders[orderId];
        bool isProvider = order.provider == msg.sender;
        require(isProvider || order.user == msg.sender, "Not your order");
        require(
            order.status == OrderStatus.Pending || order.status == OrderStatus.InProgress,
            "Order already closed"
        );
        // refundableAt is 0 while pending, so this only blocks customers of started orders.
        require(isProvider || block.timestamp >= order.refundableAt, "Refund not available yet");

        order.status = OrderStatus.Cancelled;
        emit OrderCancelled(orderId);
        _sendEther(order.user, order.price);
    }

    /// @notice Returns the active services of one provider.
    function getServices(address owner) external view returns (Service[] memory) {
        return _activeServices(owner);
    }

    /// @notice Returns every active service.
    function getAllServices() external view returns (Service[] memory) {
        return _activeServices(address(0));
    }

    /// @notice Also returns deleted services, so old orders can still show their details.
    function getServiceById(uint256 serviceId) external view returns (Service memory) {
        require(serviceId < services.length, "Service not found");
        return services[serviceId];
    }

    function getAllOrders() external view returns (Order[] memory) {
        return orders;
    }

    function getOrdersByStatus(OrderStatus status) external view returns (Order[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < orders.length; i++) {
            if (orders[i].status == status) count++;
        }

        Order[] memory result = new Order[](count);
        uint256 next = 0;
        for (uint256 i = 0; i < orders.length; i++) {
            if (orders[i].status == status) result[next++] = orders[i];
        }
        return result;
    }

    function orderCount() external view returns (uint256) {
        return orders.length;
    }

    function _activeService(uint256 serviceId) private view returns (Service storage service) {
        require(serviceId < services.length, "Service not found");
        service = services[serviceId];
        require(service.isActive, "Service not available");
    }

    /// @dev The zero address matches every owner.
    function _activeServices(address owner) private view returns (Service[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < services.length; i++) {
            if (_isListed(services[i], owner)) count++;
        }

        Service[] memory result = new Service[](count);
        uint256 next = 0;
        for (uint256 i = 0; i < services.length; i++) {
            if (_isListed(services[i], owner)) result[next++] = services[i];
        }
        return result;
    }

    function _isListed(Service storage service, address owner) private view returns (bool) {
        return service.isActive && (owner == address(0) || service.owner == owner);
    }

    function _sendEther(address recipient, uint256 amount) private {
        (bool success, ) = payable(recipient).call{value: amount}("");
        require(success, "ETH transfer failed");
    }
}
