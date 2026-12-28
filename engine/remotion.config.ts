import {resolve} from 'node:path';
import {Config} from '@remotion/cli/config';

Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(2);
Config.setOverwriteOutput(false);
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    modules: [resolve('node_modules'), 'node_modules'],
  },
  output: {...config.output, assetModuleFilename: 'media/[contenthash][ext]'},
}));
