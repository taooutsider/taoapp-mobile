export const ExecutionEnvironment = { StoreClient: 'storeClient' };

const Constants = {
    isDevice: false,
    executionEnvironment: 'bare',
    expoConfig: {
        extra: {
            enableAppleWatch: false,
            enableWalletConnect: true,
            enableSavant: true,
        },
    },
};

export default Constants;
