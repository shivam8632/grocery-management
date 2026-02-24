import api from "@/lib/api";

const GlobalConstantsServices = {
  GetGlobalConstants: async () => {
    return api.get("/getGlobalConstant");
  },
};

export default GlobalConstantsServices