import MenuApp, { type MenuData } from "./menu-app";
import { seedBranches, seedCategories, seedProducts, seedSettings } from "./menu-data";

const initialData: MenuData = {
  categories: seedCategories.map((category) => ({ ...category, sortOrder: category.order })),
  products: seedProducts.map((product) => ({ ...product, image: "", status: "active", sortOrder: product.order })),
  branches: seedBranches.map((branch) => ({ ...branch, mapUrl: "", phone: "", sortOrder: branch.order })),
  settings: seedSettings,
};

export default function Home() {
  return <MenuApp initialData={initialData} />;
}
