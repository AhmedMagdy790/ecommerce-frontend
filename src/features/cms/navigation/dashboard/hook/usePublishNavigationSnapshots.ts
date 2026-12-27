import { useMutation, useQueryClient } from "@tanstack/react-query";
import { publishNavigationSnapshots } from "../../api/navigationSnapshot.service";


export const usePublishNavigationSnapshots = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: publishNavigationSnapshots,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["navigation"] });
    },
  });
};