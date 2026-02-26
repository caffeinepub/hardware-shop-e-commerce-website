import ProductCategory "main";

module {
  type OldActor = { var categories : [ProductCategory.ProductCategory] };
  type NewActor = { categories : [ProductCategory.ProductCategory] };

  public func run(old : OldActor) : NewActor {
    {
      categories = old.categories;
    };
  };
};
