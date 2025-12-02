const topMarketIds = [
  "0x4ca0f92fc28be0c9761326016b5a1a2177dd6375558365116b5bdda9abc229ce",
  "0x54d4505adef6a5cef26bc403a33d595620ded4e15b9e2bc3dd489b714813366a",
  "0xc4068b76801bf8988b5372c64d611ce2a477f85512e5ec55270c426176bc73e2",
  "0x84d6fad5c0450811f8c163560e90ba7f621506371ec17fb07885dda2a6f435ed",
  "0x1a6d3a59f45904e0a4a2eed269fc2f552e7e407ac90aaaeb602c31b017573f88",
  "0xdfd641eef7668118e219c909562f97282b9d21fa15927284723f0a8b493efb18",
];

const remainingMarketIds = [
  "0x2d7092545081b81ba33bf817b302f9609254f15f4354016631aec3bb39461f99",
  "0x9b9980167ecc3645ff1a5517886652d94a0825e54a77d2057cbbe3ebee015963",
  "0xf1bc70398e9b469db459f3153433c6bd1253bd02377248ee29bd346a218e6243",
  "0xe5bfc48fc29146d756c9dac69f096d56cc4fc5ae75c98c1ad045c3356d14eb82",
  "0x1c79dac019f73e4060494ab1b4fcba734350656d6fc4d474f6a238c13c6f9ced",
  "0x96408895e808e45d95de88784092683963f415985823b8336605e6fc6de97668",
  "0x25f4199b79a3db374b93a695e48cdc0c48c7aac844fc7ed04a0166e21ac7a072",
  "0x1e8369b298705c468c1a313a729bae0dbd4410587465cc69276bf8ba4e0231c1",
  "0x2a01aab6359dd0e801716f385a74d17e0dd754c3d24238604ed7d549ddefd611",
  "0x0db9bd22e4c6d4ef0a504f85708944056f5ecf82d753b9154c7be88b8c2ec5e9",
  "0xc559df216747fc11540e638646c384ad977617d6d8f0ea5ffdfc18d52e58ab01",
  "0x0aa743f5462513333f15ae0799ef8d9c000f3b26a75a0b6fe7cd62e3e17bcf80",
  "0x5aeb66848398815d1c8485135dc539355028fb3c32d662af9eeecfd47050a1a6",
  "0xf12a831d2901a1c1130fb81c88c3b443c62be3cd14547625f2db8a5f2b187d2c",
  "0x56cb0ef0b9d59125373112523b0adfc446dff989268547fa1a3379a6f98f5efd",
  "0x36374ac84498d300f99010e2ea693bea12479be910570fc49e986c5f899dccf6",
  "0x329e14c73ef0712dd1359d56476f3dd9c1c032f9c755556e5bd0cb536fb479d3",
  "0xb7b7946c5152b045c453769a0b442b8a42415ed9bb95ba5f59203bf40c5f2f03",
  "0xf4c788c83bd57e4dd4ff092b8d6e6a9f55b5b7584090043e18d5b02c70fbd5f6",
];

interface Markets {
  [marketId: string]: {
    oracleScaleFactor: number;
    minPriceTickSize: number;
    oracleSymbol: string;
  };
}

const markets: Markets = {
  "0x4ca0f92fc28be0c9761326016b5a1a2177dd6375558365116b5bdda9abc229ce": {
    oracleScaleFactor: 6,
    minPriceTickSize: 1,
    oracleSymbol:
      "0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43",
  },
  "0x54d4505adef6a5cef26bc403a33d595620ded4e15b9e2bc3dd489b714813366a": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.1,
    oracleSymbol:
      "0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace",
  },
  "0xf1bc70398e9b469db459f3153433c6bd1253bd02377248ee29bd346a218e6243": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0xeff7446475e218517566ea99e72a4abec2e1bd8498b43b7d8331e29dcb059389",
  },
  "0xc4068b76801bf8988b5372c64d611ce2a477f85512e5ec55270c426176bc73e2": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x8963217838ab4cf5cadc172203c1f0b763fbaa45f346d8ee50ba994bbcac3026",
  },
  "0xe5bfc48fc29146d756c9dac69f096d56cc4fc5ae75c98c1ad045c3356d14eb82": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.1,
    oracleSymbol: "HELIX_AI_INDEX/USDT",
  },
  "0x84d6fad5c0450811f8c163560e90ba7f621506371ec17fb07885dda2a6f435ed": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x2b9ab1e972a281585084148ba1389800799bd4be63b957507db1349314e47445",
  },
  "0x1a6d3a59f45904e0a4a2eed269fc2f552e7e407ac90aaaeb602c31b017573f88": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x4ca4beeca86f0d164160323817a4e42b10010a724c2217c6ee41b54cd4cc61fc",
  },
  "0xdfd641eef7668118e219c909562f97282b9d21fa15927284723f0a8b493efb18": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0xa903b5a82cb572397e3d47595d2889cf80513f5b4cf7a36b513ae10cc8b1e338",
  },
  "0x2d7092545081b81ba33bf817b302f9609254f15f4354016631aec3bb39461f99": {
    oracleScaleFactor: 6,
    minPriceTickSize: 1e-9,
    oracleSymbol:
      "0xd69731a2e74ac1ce884fc3890f7ee324b6deb66147055249568869ed700882e4",
  },
  "0x9b9980167ecc3645ff1a5517886652d94a0825e54a77d2057cbbe3ebee015963": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x7a5bc1d2b56ad029048cd63964b3ad2776eadf812edc1a43a31406cb54bff592",
  },
  "0x1c79dac019f73e4060494ab1b4fcba734350656d6fc4d474f6a238c13c6f9ced": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x2f95862b045670cd22bee3114c39763a4a08beeb663b145d283c31d7d1101c4f",
  },
  "0x96408895e808e45d95de88784092683963f415985823b8336605e6fc6de97668": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x5a48c03e9b9cb337801073ed9d166817473697efff0d138874e0f6a33d6d5aa6",
  },
  "0x25f4199b79a3db374b93a695e48cdc0c48c7aac844fc7ed04a0166e21ac7a072": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol: "WLFI/USDT",
  },
  "0x1e8369b298705c468c1a313a729bae0dbd4410587465cc69276bf8ba4e0231c1": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0xb1073854ed24cbc755dc527418f52b7d271f6cc967bbf8d8129112b18860a593",
  },
  "0x2a01aab6359dd0e801716f385a74d17e0dd754c3d24238604ed7d549ddefd611": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.000001,
    oracleSymbol:
      "0x7a01fca212788bba7c5bf8c9efd576a8a722f070d2c17596ff7bb609b8d5c3b9",
  },
  "0x0db9bd22e4c6d4ef0a504f85708944056f5ecf82d753b9154c7be88b8c2ec5e9": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x49f6b65cb1de6b10eaf75e7c03ca029c306d0357e91b5311b175084a5ad55688",
  },
  "0xc559df216747fc11540e638646c384ad977617d6d8f0ea5ffdfc18d52e58ab01": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0xb00b60f88b03a6a625a8d1c048c3f66653edf217439983d037e7222c4e612819",
  },
  "0x0aa743f5462513333f15ae0799ef8d9c000f3b26a75a0b6fe7cd62e3e17bcf80": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0xd0ca23c1cc005e004ccf1db5bf76aeb6a49218f43dac3d4b275e92de12ded4d1",
  },
  "0x5aeb66848398815d1c8485135dc539355028fb3c32d662af9eeecfd47050a1a6": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x03ae4db29ed4ae33d323568895aa00337e658e348b37509f5372ae51f0af00d5",
  },
  "0xf12a831d2901a1c1130fb81c88c3b443c62be3cd14547625f2db8a5f2b187d2c": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "HELIX_EMERGING_L1_INDEX",
  },
  "0x56cb0ef0b9d59125373112523b0adfc446dff989268547fa1a3379a6f98f5efd": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol: "H100/USDT",
  },
  "0x36374ac84498d300f99010e2ea693bea12479be910570fc49e986c5f899dccf6": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x16dad506d7db8da01c87581c87ca897a012a153557d4d578c3b9c9e1bc0632f1",
  },
  "0x329e14c73ef0712dd1359d56476f3dd9c1c032f9c755556e5bd0cb536fb479d3": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0xfee33f2a978bf32dd6b662b65ba8083c6773b494f8401194ec1870c640860245",
  },
  "0xb7b7946c5152b045c453769a0b442b8a42415ed9bb95ba5f59203bf40c5f2f03": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0xa483243eed64ca27a1f6e26385b7d1e0d07e9fe264bb6903efb3efc4689d3fe7",
  },
  "0xf4c788c83bd57e4dd4ff092b8d6e6a9f55b5b7584090043e18d5b02c70fbd5f6": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x7302dee641a08507c297a7b0c8b3efa74a48a3baa6c040acab1e5209692b7e59",
  },
};

export { topMarketIds, remainingMarketIds, markets };
