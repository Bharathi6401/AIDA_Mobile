import { create } from 'zustand';

interface InventoryItem {
  id: string;
  part_id: string;
  part_name: string;
  quantity_used: number;
  source?: string;
}

interface SelectedInventory {
  taskId: string;
  items: InventoryItem[];
}

interface InventoryStore {
  selectedInventory: SelectedInventory | null;
  setSelectedInventory: (data: SelectedInventory) => void;
}

export const useInventoryStore = create<InventoryStore>((set) => ({
  selectedInventory: null,
  setSelectedInventory: (data) => set({ selectedInventory: data }),
}));
