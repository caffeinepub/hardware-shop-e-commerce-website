import Array "mo:core/Array";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Principal "mo:core/Principal";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Stripe "stripe/Stripe";
import StripeMixin "stripe/StripeMixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let stripe = Stripe.init(accessControlState, "usd");
  include StripeMixin(stripe);

  include MixinStorage();

  // Product Types
  public type ProductCategory = {
    #buildingMaterials;
    #tools;
    #hardware;
    #safetyEquipment;
    #electricalSupplies;
    #plumbingSupplies;
  };

  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat; // price in cents
    category : ProductCategory;
    image : ?Storage.ExternalBlob;
    stockQuantity : Nat;
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type CustomerOrder = {
    id : Nat;
    customerId : Principal;
    items : [CartItem];
    totalAmount : Nat;
    status : OrderStatus;
    shippingAddress : Text;
    paymentStatus : PaymentStatus;
  };

  public type OrderStatus = {
    #pending;
    #processed;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type PaymentStatus = {
    #pending;
    #completed;
    #failed;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    address : Text;
  };

  // State
  var nextProductId = 1;
  var nextOrderId = 1;

  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, CustomerOrder>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Store all categories
  let categories = List.empty<ProductCategory>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Public Functions - Browsing (accessible to all including guests)

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getProductById(productId : Nat) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func getProductsByCategory(category : ProductCategory) : async [Product] {
    products.values().toArray().filter(func(p) { p.category == category });
  };

  public query ({ caller }) func searchProductsByName(searchTerm : Text) : async [Product] {
    products.values().toArray().filter(func(p) { p.name.contains(#text searchTerm) });
  };

  public query ({ caller }) func getAllCategories() : async [ProductCategory] {
    categories.toArray();
  };

  // Admin Functions - Product Management
  public shared ({ caller }) func addProduct(
    name : Text,
    description : Text,
    price : Nat,
    category : ProductCategory,
    image : ?Storage.ExternalBlob,
    stockQuantity : Nat,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let product : Product = {
      id = nextProductId;
      name;
      description;
      price;
      category;
      image;
      stockQuantity;
    };

    products.add(nextProductId, product);
    nextProductId += 1;
  };

  public shared ({ caller }) func updateProduct(
    productId : Nat,
    name : Text,
    description : Text,
    price : Nat,
    category : ProductCategory,
    image : ?Storage.ExternalBlob,
    stockQuantity : Nat,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        let updatedProduct : Product = {
          id = productId;
          name;
          description;
          price;
          category;
          image;
          stockQuantity;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func removeProduct(productId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can remove products");
    };

    products.remove(productId);
  };

  public shared ({ caller }) func addCategory(category : ProductCategory) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add categories");
    };

    // Check if category already exists
    let categoryExists = categories.toArray().any(func(cat) { cat == category });

    if (categoryExists) {
      Runtime.trap("Category already exists");
    } else {
      categories.add(category);
    };
  };

  // Order Functions

  public shared ({ caller }) func placeOrder(
    items : [CartItem],
    totalAmount : Nat,
    shippingAddress : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let order : CustomerOrder = {
      id = nextOrderId;
      customerId = caller;
      items;
      totalAmount;
      status = #pending;
      shippingAddress;
      paymentStatus = #pending;
    };

    orders.add(nextOrderId, order);
    nextOrderId += 1;
    order.id;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder : CustomerOrder = {
          order with status;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getOrderById(orderId : Nat) : async ?CustomerOrder {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        // Only allow the customer who placed the order or admins to view it
        if (order.customerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
    };
  };

  public query ({ caller }) func getCustomerOrders(customerId : Principal) : async [CustomerOrder] {
    // Only allow users to view their own orders, or admins to view any orders
    if (caller != customerId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };

    orders.values().toArray().filter(func(o) { o.customerId == customerId });
  };

  // Initialize Stripe Prices
  public shared ({ caller }) func initializeStore() : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can initialize the store");
    };

    stripe.addStripePrice(
      caller,
      {
        priceId = "building_materials";
        name = "Building Materials";
        description = "Various construction materials";
        unitAmount = 0;
      },
    );

    stripe.addStripePrice(
      caller,
      {
        priceId = "tools";
        name = "Tools";
        description = "Hand tools and power tools";
        unitAmount = 0;
      },
    );

    stripe.addStripePrice(
      caller,
      {
        priceId = "hardware";
        name = "Hardware";
        description = "Nails, screws, fasteners, etc.";
        unitAmount = 0;
      },
    );

    stripe.addStripePrice(
      caller,
      {
        priceId = "safety_equipment";
        name = "Safety Equipment";
        description = "Helmets, gloves, safety gear";
        unitAmount = 0;
      },
    );

    stripe.addStripePrice(
      caller,
      {
        priceId = "electrical_supplies";
        name = "Electrical Supplies";
        description = "Wires, outlets, switches, etc.";
        unitAmount = 0;
      },
    );

    stripe.addStripePrice(
      caller,
      {
        priceId = "plumbing_supplies";
        name = "Plumbing Supplies";
        description = "Pipes, fittings, fixtures";
        unitAmount = 0;
      },
    );
  };
};
