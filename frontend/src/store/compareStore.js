import { create } from 'zustand';

export const useCompareStore = create((set, get) => ({
  colleges: [], // Holds full college objects (max 3)
  
  addCollege: (college) => {
    const list = get().colleges;
    if (list.length >= 3) {
      return { success: false, error: 'You can compare a maximum of 3 colleges at a time' };
    }
    if (list.some(c => c._id === college._id)) {
      return { success: false, error: 'This college is already in your comparison list' };
    }
    set({ colleges: [...list, college] });
    return { success: true };
  },

  removeCollege: (collegeId) => {
    set({ colleges: get().colleges.filter(c => c._id !== collegeId) });
  },

  clearCompareList: () => {
    set({ colleges: [] });
  },

  setCompareList: (collegesList) => {
    set({ colleges: collegesList.slice(0, 3) });
  },

  isInCompare: (collegeId) => {
    return get().colleges.some(c => c._id === collegeId);
  }
}));
