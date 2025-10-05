// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FrozenFoodSupplyChain {
    address public owner;
    uint256 public supplierCount;
    uint256 public orderCount;
    uint256 public constant PENALTY_POINTS = 10;
    uint256 public constant REWARD_POINTS = 5;

    constructor() {
        owner = msg.sender;
    }

    struct Supplier {
        uint256 id;
        string name;
        uint256 score;
        bool active;
        uint256 ordersFulfilled;
        uint256 ordersFailed;
    }

    struct Order {
        uint256 id;
        string productType;
        uint256 quantity;
        address customer;
        uint256 primarySupplierId;
        uint256 fulfilledBySupplierId;
        string status;
        uint256 timestamp;
        string currentLocation;
        string deliveryStatus;
    }

    mapping(uint256 => Supplier) public suppliers;
    mapping(uint256 => mapping(string => uint256)) public inventory;
    mapping(uint256 => Order) public orders;

    event SupplierAdded(uint256 id, string name, uint256 initialScore);
    event SupplierScoreUpdated(uint256 id, uint256 newScore, uint256 ordersFulfilled, uint256 ordersFailed);
    event InventoryUpdated(uint256 supplierId, string productType, uint256 newAmount);
    event OrderPlaced(uint256 orderId, string productType, uint256 quantity, address customer, uint256 primarySupplierId);
    event OrderFulfilled(uint256 orderId, uint256 supplierId);
    event OrderFailed(uint256 orderId, uint256 supplierId, string reason);
    event OrderRerouted(uint256 orderId, uint256 fromSupplier, uint256 toSupplier);
    event OrderLocationUpdated(uint256 orderId, string newLocation, string deliveryStatus);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    function addSupplier(string memory _name, uint256 _initialScore) public onlyOwner {
        supplierCount++;
        suppliers[supplierCount] = Supplier({
            id: supplierCount,
            name: _name,
            score: _initialScore,
            active: true,
            ordersFulfilled: 0,
            ordersFailed: 0
        });
        
        emit SupplierAdded(supplierCount, _name, _initialScore);
    }

    function addInventory(uint256 _supplierId, string memory _productType, uint256 _quantity) 
        public 
        onlyOwner 
    {
        require(_supplierId > 0 && _supplierId <= supplierCount, "Invalid supplier");
        inventory[_supplierId][_productType] += _quantity;
        emit InventoryUpdated(_supplierId, _productType, inventory[_supplierId][_productType]);
    }

    function findHighestScoreSupplier() internal view returns (uint256) {
        uint256 bestSupplierId = 0;
        uint256 highestScore = 0;

        for (uint256 i = 1; i <= supplierCount; i++) {
            if (suppliers[i].active && suppliers[i].score > highestScore) {
                highestScore = suppliers[i].score;
                bestSupplierId = i;
            }
        }

        return bestSupplierId;
    }

    function findBestSupplierWithStock(string memory _productType, uint256 _quantity) 
        internal 
        view 
        returns (uint256) 
    {
        uint256 bestSupplierId = 0;
        uint256 highestScore = 0;

        for (uint256 i = 1; i <= supplierCount; i++) {
            if (suppliers[i].active && 
                inventory[i][_productType] >= _quantity &&
                suppliers[i].score > highestScore) {
                highestScore = suppliers[i].score;
                bestSupplierId = i;
            }
        }

        return bestSupplierId;
    }

    function customerDemand(string memory _productType, uint256 _quantity) public returns (uint256) {
        orderCount++;
        
        uint256 primarySupplierId = findHighestScoreSupplier();
        require(primarySupplierId != 0, "No active supplier available");

        orders[orderCount] = Order({
            id: orderCount,
            productType: _productType,
            quantity: _quantity,
            customer: msg.sender,
            primarySupplierId: primarySupplierId,
            fulfilledBySupplierId: 0,
            status: "Pending",
            timestamp: block.timestamp,
            currentLocation: "",
            deliveryStatus: ""
        });

        emit OrderPlaced(orderCount, _productType, _quantity, msg.sender, primarySupplierId);
        
        return orderCount;
    }

    function fulfillOrder(uint256 _orderId) 
        public 
        onlyOwner 
    {
        require(_orderId > 0 && _orderId <= orderCount, "Invalid order");
        Order storage order = orders[_orderId];
        require(keccak256(bytes(order.status)) == keccak256(bytes("Pending")), "Order already processed");

        uint256 primarySupplierId = order.primarySupplierId;
        
        if (inventory[primarySupplierId][order.productType] >= order.quantity && suppliers[primarySupplierId].active) {
            executeOrderFulfillment(_orderId, primarySupplierId);
        } else {
            emit OrderFailed(_orderId, primarySupplierId, "Insufficient inventory or inactive");
            updateSupplierScore(primarySupplierId, PENALTY_POINTS, true);
            
            uint256 backupSupplierId = findBestSupplierWithStock(order.productType, order.quantity);
            
            if (backupSupplierId != 0) {
                emit OrderRerouted(_orderId, primarySupplierId, backupSupplierId);
                executeOrderFulfillment(_orderId, backupSupplierId);
            } else {
                order.status = "Failed";
            }
        }
    }

    function executeOrderFulfillment(uint256 _orderId, uint256 _supplierId) internal {
        Order storage order = orders[_orderId];
        
        inventory[_supplierId][order.productType] -= order.quantity;
        emit InventoryUpdated(_supplierId, order.productType, inventory[_supplierId][order.productType]);

        order.fulfilledBySupplierId = _supplierId;
        order.status = "Fulfilled";
        order.currentLocation = "Factory";
        order.deliveryStatus = "Produced";

        updateSupplierScore(_supplierId, REWARD_POINTS, false);

        emit OrderFulfilled(_orderId, _supplierId);
    }

    function updateSupplierScore(uint256 _supplierId, uint256 _points, bool deduct) internal {
        if (deduct) {
            if (suppliers[_supplierId].score >= _points) {
                suppliers[_supplierId].score -= _points;
            } else {
                suppliers[_supplierId].score = 0;
            }
            suppliers[_supplierId].ordersFailed++;
        } else {
            suppliers[_supplierId].score += _points;
            suppliers[_supplierId].ordersFulfilled++;
        }

        emit SupplierScoreUpdated(
            _supplierId, 
            suppliers[_supplierId].score,
            suppliers[_supplierId].ordersFulfilled,
            suppliers[_supplierId].ordersFailed
        );
    }

    function updateOrderLocation(uint256 _orderId, string memory _newLocation, string memory _deliveryStatus)
        public
        onlyOwner
    {
        require(_orderId > 0 && _orderId <= orderCount, "Invalid order");
        orders[_orderId].currentLocation = _newLocation;
        orders[_orderId].deliveryStatus = _deliveryStatus;
        emit OrderLocationUpdated(_orderId, _newLocation, _deliveryStatus);
    }

    function getSupplierInventory(uint256 _supplierId, string memory _productType) 
        public 
        view 
        returns (uint256) 
    {
        return inventory[_supplierId][_productType];
    }

    function getOrder(uint256 _orderId) 
        public 
        view 
        returns (Order memory) 
    {
        return orders[_orderId];
    }

    function getSupplier(uint256 _supplierId) 
        public 
        view 
        returns (Supplier memory) 
    {
        return suppliers[_supplierId];
    }

    function getAllOrders() 
        public 
        view 
        returns (Order[] memory) 
    {
        Order[] memory allOrders = new Order[](orderCount);
        for (uint256 i = 1; i <= orderCount; i++) {
            allOrders[i - 1] = orders[i];
        }
        return allOrders;
    }

    function getAllSuppliers() 
        public 
        view 
        returns (Supplier[] memory) 
    {
        Supplier[] memory allSuppliers = new Supplier[](supplierCount);
        for (uint256 i = 1; i <= supplierCount; i++) {
            allSuppliers[i - 1] = suppliers[i];
        }
        return allSuppliers;
    }
}