import api from "@/services/api";

export interface Favourite {
  _id: string;
  userId: string;
  experienceId: string;
  createdAt: string;
}

export const favouriteService = {
  async list(): Promise<Favourite[]> {
    const response = await api.get("/favourites");
    return response.data.data;
  },

  async add(experienceId: string): Promise<Favourite> {
    const response = await api.post(`/favourites/${experienceId}`);
    return response.data.data.favourite;
  },

  async remove(experienceId: string): Promise<void> {
    await api.delete(`/favourites/${experienceId}`);
  },
};
