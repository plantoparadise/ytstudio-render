import { Config } from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCrf(16);
Config.setColorSpace('bt709');
Config.setEntryPoint('./src/index.ts');
