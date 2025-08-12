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
  selectedInventoryByTask: Record<string, SelectedInventory>;
  setSelectedInventoryForTask: (taskId: string, items: InventoryItem[]) => void;
}

export const useInventoryStore = create<InventoryStore>((set) => ({
  selectedInventoryByTask: {},

  setSelectedInventoryForTask: (taskId, items) =>
    set((state) => ({
      selectedInventoryByTask: {
        ...state.selectedInventoryByTask,
        [taskId]: { taskId, items },
      },
    })),
}));
