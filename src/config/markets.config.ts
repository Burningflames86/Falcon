const topMarketIds = [
  "0x0ee7ca44147bab6ec81ac293b5fe7915488e612af59964b2d663d6008d861dee",
  "0xe9c90a90ec75194ba9693f12b58a88a06937599e00c2adbc565a7b1a6ffbe4ed",
  "0x790aee464fbbd02cf4476444554c71d1225f7edfe15e6dc7f874c455fd883d31",
  "0x3ceb3579ed75d237547590471c5fe69c23dab30afb7bc338d24dd0b25af73c9f",
  "0xecf1cefce2e49ee94b5c16353915e73619b8c15d6670e9661bd2697c3bc9fa98",
  "0xa3d0ef8d845ada306a53baabd04edab9c5525ba9e011648a09aa064db5ca3442",
];

const remainingMarketIds = [
  "0xc61fddd1e6b09137be87af41980d4804c94ab71de96d1c02eaad3356f877978f",
  "0xc5a03089cff2aa0364864b428a11654b8e8e34a0476f9cd81f52fe518fde66e1",
  "0x19c0675efd59420b4dc7c281305992aa46365002d30ec1494880fae151a30156",
  "0x771f3b734d5f6b5a5f0d0584a027655744aba77130ca0ea5090d9332a6586c8b",
  "0xb562b7a440a435e0065d1a22ab74f1f40f25e35476854cd62ee2897c444a287d",
  "0x192c9f1fb14301ef5d52dfdc0201215c389f391a3e213b65e3df67dc14f36492",
  "0x324dd1a31695cb8cd7243f9e04286492653c9c146d7576379fb2848ab7cab76a",
  "0x4b5d6df8a6f9265dea1e0451493c067f1cfd80b2377ffe912d23ca9c7f24973e",
  "0x900c9ada2fe3445b44ef2fa3be01cf5eda1baee2ef57bc8b353a498912dcb6fe",
  "0x33353622e471d42f4e42334f0dc1f3b49738f18abf4c75b240d4f6ba5f2a52d8",
  "0xacaafac6a484ac5a41a7f5914b1c01bff55ea40b67283746447ba29a949ed781",
  "0xb9d9202c588e860382c96aee096f9655fce339f6b51833a939a37d2437080c17",
  "0xc27b4c131562c9b0d3ddcec8cd627dd1199422051adaa2e5986bb605734b5ccc",
  "0x5dec5f8bbd072dd1a361c45856516b0cefcbd74b3ea93a2075b5e208395b4136",
  "0x802ff0b7a26a1e5f1665f88919b25db52a5b110d11763e427b9b4875e3b74385",
  "0xb846b1623674f02ab48faec679d4bd31ed40b6a125f9605be6f99131286e8492",
  "0x34b37a03ba1f002f25aa804558972aaff44844088acc92b8dce61e8b2103a6f5",
  "0x3a21d9dda2ab2b60d356ee72acffb739bbbe4f4a3e2de37500e42a94f14036c6",
  "0xcf40fa9f6f7ee66e71d3750d8fb8a69b85cd084c628d804db477274652e6c693",
  "0x06762bf31ba2a80e0e60ebf85b0895de582e55bfe7f2b49f3e503a1c1bbf3feb",
  "0x2c6bd0f72de7fedcd57499286c370742b35c77d21443877099e3724b0e7d69cc",
  "0x3148930df09777ba6dbbb7af192cad6e40f1ecefe17b6089ee5fe649e9d36740",
  "0x64346a936e6161c5064574e549ffa2e66837c5632aa8e74429f716c9dff44a59",
  "0x142846ceefba05b25d0da3faa67ce6f29a73bf1b2da30d87129b3a16a20d76ec",
  "0x99c6d0dcc67e95dd9be29a6b393aa0bf6ccc07361dad9e4aec7897d90aeacf4b",
  "0xeee0f9cf374a8e20a2d0e20b827984f8a398615cf633fcfdec0323d8c1a4877a",
  "0xcf98ddf04e0d858561f0ecdfbf2ea4bcf8fd60f78481f78a7454b35ec6faf2ea",
  "0xae6a59cf878786e337905f34c6bf0142a3f382d9f6153a91dbb0911e0081e76d",
  "0xff2ff43d84ce9786d8cc342ed6f6f699aef0a5015b7ffd60891448192f8679b7",
  "0xae60d32c901e0fcd36951ad9c80947e6a3206d0fabe089064fba5b4dbe87c088",
  "0x5d379fa10f0a74cd5983391b7391fa72af9cb4c0740a72adb1aed966e78103f3",
  "0x771addc2a9701879fc3953846316b2b278964885668eb4ef3d7a857ecbbd7ef7",
  "0x291f404810c663e5fdd68b50454c1014760227842d420a2315f88311efe6ec41",
];

interface Markets {
  [marketId: string]: {
    oracleScaleFactor: number;
    minPriceTickSize: number;
    oracleSymbol: string;
  };
}

const markets: Markets = {
  "0x0ee7ca44147bab6ec81ac293b5fe7915488e612af59964b2d663d6008d861dee": {
    oracleScaleFactor: 6,
    minPriceTickSize: 1,
    oracleSymbol:
      "0x00039d9e45394f473ab1f050a1b963e6b05351e52d71e507509ada0c95ed75b8",
  },
  "0xe9c90a90ec75194ba9693f12b58a88a06937599e00c2adbc565a7b1a6ffbe4ed": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.1,
    oracleSymbol:
      "0x000362205e10b3a147d02792eccee483dca6c7b44ecce7012cb8c6e0b68b3ae9",
  },
  "0x790aee464fbbd02cf4476444554c71d1225f7edfe15e6dc7f874c455fd883d31": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x000344d7a7d81f051ee273a63f94f8bef7d44ca89aa03e0c5bf4d085df19adb6",
  },
  "0x3ceb3579ed75d237547590471c5fe69c23dab30afb7bc338d24dd0b25af73c9f": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x000335fd3f3ffa06cfd9297b97367f77145d7a5f132e84c736cc471dd98621fe",
  },
  "0xecf1cefce2e49ee94b5c16353915e73619b8c15d6670e9661bd2697c3bc9fa98": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x00039f8a144f4a62715ca60aec1cf848c4821375c57e2259c6c90b7fa49db693",
  },
  "0xa3d0ef8d845ada306a53baabd04edab9c5525ba9e011648a09aa064db5ca3442": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "922",
  },
  "0xc61fddd1e6b09137be87af41980d4804c94ab71de96d1c02eaad3356f877978f": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1272",
  },
  "0xc5a03089cff2aa0364864b428a11654b8e8e34a0476f9cd81f52fe518fde66e1": {
    oracleScaleFactor: 6,
    minPriceTickSize: 1e-7,
    oracleSymbol:
      "0x00032ce910d5ee7e47506b9f0607acdc017fb6cd92ed3696eb3573db6ad41cb9",
  },
  "0x19c0675efd59420b4dc7c281305992aa46365002d30ec1494880fae151a30156": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x00036d7a1251e3f67d6658466b5e9e7fe8418af7feac9567ff322bff95cc2401",
  },
  "0x771f3b734d5f6b5a5f0d0584a027655744aba77130ca0ea5090d9332a6586c8b": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x00030ab7d02fbba9c6304f98824524407b1f494741174320cfd17a2c22eec1de",
  },
  "0xb562b7a440a435e0065d1a22ab74f1f40f25e35476854cd62ee2897c444a287d": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.000001,
    oracleSymbol:
      "0x000356ca64d3b32135e17dc0dc721a645bf50d0303be8ceb2cdca0a50bab8fdc",
  },
  "0x192c9f1fb14301ef5d52dfdc0201215c389f391a3e213b65e3df67dc14f36492": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1346",
  },
  "0x324dd1a31695cb8cd7243f9e04286492653c9c146d7576379fb2848ab7cab76a": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x0003481a2f7fe21c01d427f39035541d2b7a53db9c76234dc36082e6ad6db7f5",
  },
  "0x4b5d6df8a6f9265dea1e0451493c067f1cfd80b2377ffe912d23ca9c7f24973e": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x00033a4f1021830ac0e7b7a03f70ed56fecb0ac2a10c8ea5328c240c847b71f3",
  },
  "0x900c9ada2fe3445b44ef2fa3be01cf5eda1baee2ef57bc8b353a498912dcb6fe": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "954",
  },
  "0x33353622e471d42f4e42334f0dc1f3b49738f18abf4c75b240d4f6ba5f2a52d8": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x0003c93d9477344d0f2516c4605008399e6750d492a60ab85a9ecb2e441e87b3",
  },
  "0xacaafac6a484ac5a41a7f5914b1c01bff55ea40b67283746447ba29a949ed781": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.000001,
    oracleSymbol:
      "0x0003487e79423ea3c34f4edfc8bb112b0d0fbe054906644912b04bd5a3c6243b",
  },
  "0xb9d9202c588e860382c96aee096f9655fce339f6b51833a939a37d2437080c17": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1314",
  },
  "0xc27b4c131562c9b0d3ddcec8cd627dd1199422051adaa2e5986bb605734b5ccc": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x0003b1cb55b8a00a18111ff745b56d70f04c2d41e03fc7fd8d3d9b09f142aad9",
  },
  "0x5dec5f8bbd072dd1a361c45856516b0cefcbd74b3ea93a2075b5e208395b4136": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x0003f57f2052095349bdb01a9a82b30701c5fbfa4c5a65c5d42031083890501e",
  },
  "0x802ff0b7a26a1e5f1665f88919b25db52a5b110d11763e427b9b4875e3b74385": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1435",
  },
  "0xb846b1623674f02ab48faec679d4bd31ed40b6a125f9605be6f99131286e8492": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.000001,
    oracleSymbol:
      "0x0003ba5e477371c9cd5446281354a91e66c233dd50e26efe6abbfdc310b92dab",
  },
  "0x34b37a03ba1f002f25aa804558972aaff44844088acc92b8dce61e8b2103a6f5": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol: "1182",
  },
  "0x3a21d9dda2ab2b60d356ee72acffb739bbbe4f4a3e2de37500e42a94f14036c6": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1163",
  },
  "0xcf40fa9f6f7ee66e71d3750d8fb8a69b85cd084c628d804db477274652e6c693": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.0001,
    oracleSymbol:
      "0x0003f9ec12942ff27b28ab151905c8fc1cb280518d8bbd3885d410eaa50ddc56",
  },
  "0x06762bf31ba2a80e0e60ebf85b0895de582e55bfe7f2b49f3e503a1c1bbf3feb": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1292",
  },
  "0x2c6bd0f72de7fedcd57499286c370742b35c77d21443877099e3724b0e7d69cc": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x0003c6405661f306b96c352b0ed428e190b76e1f14641fb5b68652f9ca8d9af5",
  },
  "0x3148930df09777ba6dbbb7af192cad6e40f1ecefe17b6089ee5fe649e9d36740": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x0003c16c6aed42294f5cb4741f6e59ba2d728f0eae2eb9e6d3f555808c59fc45",
  },
  "0x64346a936e6161c5064574e549ffa2e66837c5632aa8e74429f716c9dff44a59": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol: "1042",
  },
  "0x142846ceefba05b25d0da3faa67ce6f29a73bf1b2da30d87129b3a16a20d76ec": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x0003d5a1e39f957e312e307d535c8c28315172442ae0c39d9488e908c3762c85",
  },
  "0x99c6d0dcc67e95dd9be29a6b393aa0bf6ccc07361dad9e4aec7897d90aeacf4b": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol: "1683",
  },
  "0xeee0f9cf374a8e20a2d0e20b827984f8a398615cf633fcfdec0323d8c1a4877a": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x00034a6c27424c06b3441b8714c9b11bb4e7dc38548a525cee36ee232ffea013",
  },
  "0xcf98ddf04e0d858561f0ecdfbf2ea4bcf8fd60f78481f78a7454b35ec6faf2ea": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x000348ce31679e9ce1f80ec929f1d7c86499569d67f1cea80a90d6e5e3c127a7",
  },
  "0xae6a59cf878786e337905f34c6bf0142a3f382d9f6153a91dbb0911e0081e76d": {
    oracleScaleFactor: 6,
    minPriceTickSize: 1e-10,
    oracleSymbol:
      "0x00032fd010bde9fb3b8b53c126bd8a0bd2c3b3fbaceb33605cd46a7e461e4da8",
  },
  "0xff2ff43d84ce9786d8cc342ed6f6f699aef0a5015b7ffd60891448192f8679b7": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.00001,
    oracleSymbol:
      "0x0003eae10f93ab9aeb6d1aa757b07938eed75a0d09cbe15df8521dc3d6bfb633",
  },
  "0xae60d32c901e0fcd36951ad9c80947e6a3206d0fabe089064fba5b4dbe87c088": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x0003194c47ff85edd20e877289d23f0cac00f425ea9b558b5b015df87e162cb2",
  },
  "0x5d379fa10f0a74cd5983391b7391fa72af9cb4c0740a72adb1aed966e78103f3": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x0003d34539af562867c3cb309b59efccf40e74b404fb415eeb7699d61322aed9",
  },
  "0x771addc2a9701879fc3953846316b2b278964885668eb4ef3d7a857ecbbd7ef7": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.01,
    oracleSymbol:
      "0x00038f3b8f8be4305564abf0ed3c9cc46cb8b4303c35ab54079ea873b7d74b3a",
  },
  "0x291f404810c663e5fdd68b50454c1014760227842d420a2315f88311efe6ec41": {
    oracleScaleFactor: 6,
    minPriceTickSize: 0.001,
    oracleSymbol:
      "0x0003b778d3f6b2ac4991302b89cb313f99a42467d6c9c5f96f57c29c0d2bc24f",
  },
};

export { topMarketIds, remainingMarketIds, markets };
