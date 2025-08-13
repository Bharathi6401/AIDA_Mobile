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
  updateItemQuantity: (taskId: string, item: InventoryItem, quantity: number) => void;
  clearTaskSelection: (taskId: string) => void; // 🔹 New function
}

export const useInventoryStore = create<InventoryStore>((set) => ({
  selectedInventoryByTask: {},

  updateItemQuantity: (taskId, item, quantity) =>
    set((state) => {
      const taskKey = String(taskId);
      const prevTaskData = state.selectedInventoryByTask[taskKey] || {
        taskId: taskKey,
        items: [],
      };

      const existingIndex = prevTaskData.items.findIndex(
        (i) => i.part_id === item.part_id
      );

      let updatedItems;
      if (existingIndex !== -1) {
        updatedItems = [...prevTaskData.items];
        if (quantity > 0) {
          updatedItems[existingIndex] = {
            ...updatedItems[existingIndex],
            quantity_used: quantity,
          };
        } else {
          updatedItems.splice(existingIndex, 1); // remove if qty is 0
        }
      } else if (quantity > 0) {
        updatedItems = [...prevTaskData.items, { ...item, quantity_used: quantity }];
      } else {
        updatedItems = [...prevTaskData.items];
      }

      return {
        selectedInventoryByTask: {
          ...state.selectedInventoryByTask,
          [taskKey]: { taskId: taskKey, items: updatedItems },
        },
      };
    }),

  clearTaskSelection: (taskId) =>
    set((state) => {
      const newData = { ...state.selectedInventoryByTask };
      delete newData[String(taskId)];
      return { selectedInventoryByTask: newData };
    }),
}));
