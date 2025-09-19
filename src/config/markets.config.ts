const topMarketIds = [
  "0x54d4505adef6a5cef26bc403a33d595620ded4e15b9e2bc3dd489b714813366a",
  "0x4ca0f92fc28be0c9761326016b5a1a2177dd6375558365116b5bdda9abc229ce",
  "0x84d6fad5c0450811f8c163560e90ba7f621506371ec17fb07885dda2a6f435ed",
  "0x1a6d3a59f45904e0a4a2eed269fc2f552e7e407ac90aaaeb602c31b017573f88",
];

const remainingMarketIds = [
  "0xf1bc70398e9b469db459f3153433c6bd1253bd02377248ee29bd346a218e6243",
  "0x1e8369b298705c468c1a313a729bae0dbd4410587465cc69276bf8ba4e0231c1",
  "0x36374ac84498d300f99010e2ea693bea12479be910570fc49e986c5f899dccf6",
  "0x0db9bd22e4c6d4ef0a504f85708944056f5ecf82d753b9154c7be88b8c2ec5e9",
  "0x96408895e808e45d95de88784092683963f415985823b8336605e6fc6de97668",
  "0x1c79dac019f73e4060494ab1b4fcba734350656d6fc4d474f6a238c13c6f9ced",
  "0x9bb2341e12d7357cd6865b69e491bab5ac8b087df50906a53ffa8fc3ede59f5f",
  "0xc4068b76801bf8988b5372c64d611ce2a477f85512e5ec55270c426176bc73e2",
  "0x329e14c73ef0712dd1359d56476f3dd9c1c032f9c755556e5bd0cb536fb479d3",
  "0xc559df216747fc11540e638646c384ad977617d6d8f0ea5ffdfc18d52e58ab01",
  "0x5aeb66848398815d1c8485135dc539355028fb3c32d662af9eeecfd47050a1a6",
  "0x37d4e69a77cdca055615d55c088d5bdf1bc75801e2c00a925e0b2dae62b5d660",
  "0x0aa743f5462513333f15ae0799ef8d9c000f3b26a75a0b6fe7cd62e3e17bcf80",
  "0xa51b0df7a1ac2bea408fdc4f84f3d7060b62f976ab659b329b00065e5c8f2c37",
  "0x2e41dac6f547b1a0e88160b35e7360913e0629bfce4f847477c9552aaa48bf99",
];

interface Markets {
  [marketId: string]: {
    oracleScaleFactor: number;
    minPriceTickSize: number;
  };
}

const markets: Markets = {
  "0x54d4505adef6a5cef26bc403a33d595620ded4e15b9e2bc3dd489b714813366a": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.1,
  },

  "0x4ca0f92fc28be0c9761326016b5a1a2177dd6375558365116b5bdda9abc229ce": {
    oracleScaleFactor: 6,
    minPriceTickSize: 1,
  },

  "0x84d6fad5c0450811f8c163560e90ba7f621506371ec17fb07885dda2a6f435ed": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x1a6d3a59f45904e0a4a2eed269fc2f552e7e407ac90aaaeb602c31b017573f88": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
  },

  "0x142d0fa4506b5f404bcfdd54567797ff6767dce07afaedc90d379665f09f0520": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.1,
  },

  "0xf1bc70398e9b469db459f3153433c6bd1253bd02377248ee29bd346a218e6243": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
  },

  "0x1e8369b298705c468c1a313a729bae0dbd4410587465cc69276bf8ba4e0231c1": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x36374ac84498d300f99010e2ea693bea12479be910570fc49e986c5f899dccf6": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x0db9bd22e4c6d4ef0a504f85708944056f5ecf82d753b9154c7be88b8c2ec5e9": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x96408895e808e45d95de88784092683963f415985823b8336605e6fc6de97668": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x1c79dac019f73e4060494ab1b4fcba734350656d6fc4d474f6a238c13c6f9ced": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x9bb2341e12d7357cd6865b69e491bab5ac8b087df50906a53ffa8fc3ede59f5f": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
  },

  "0xc4068b76801bf8988b5372c64d611ce2a477f85512e5ec55270c426176bc73e2": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
  },

  "0x329e14c73ef0712dd1359d56476f3dd9c1c032f9c755556e5bd0cb536fb479d3": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0xc559df216747fc11540e638646c384ad977617d6d8f0ea5ffdfc18d52e58ab01": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
  },

  "0x5aeb66848398815d1c8485135dc539355028fb3c32d662af9eeecfd47050a1a6": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
  },

  "0x37d4e69a77cdca055615d55c088d5bdf1bc75801e2c00a925e0b2dae62b5d660": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x0aa743f5462513333f15ae0799ef8d9c000f3b26a75a0b6fe7cd62e3e17bcf80": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0xa51b0df7a1ac2bea408fdc4f84f3d7060b62f976ab659b329b00065e5c8f2c37": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
  },

  "0x2e41dac6f547b1a0e88160b35e7360913e0629bfce4f847477c9552aaa48bf99": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
  },
};

export { topMarketIds, remainingMarketIds, markets };
