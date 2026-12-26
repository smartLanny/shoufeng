module.exports = {
  saveKey: 'shoufeng.save.v1',
  maxDocsMB: 8,
  // 每个目录里允许出现的文件。截图要加新的，就在 media 这一行登记
  allow: {
    docs: /^docs\/(index\.html|[\w-]+\.js|(style|fonts)\.css|LICENSES\.txt|\.nojekyll)$/,
    art: /^art\/((li|tao|gen)\/face-(calm|closed|fierce|hurt)|patterns\/[A-Za-z]+(-normal)?)\.png$/,
    media: /^media\/(screens|screens-wide)\.jpg$/,
    sfx: /^sfx\/[a-z_]+_\d+\.m4a$/,
    test: /^test\/(saves\/)?[\w.-]+\.(js|json)$/,
    tools: /^tools\/[\w.-]+\.(js|py|txt)$/,
  },
};
