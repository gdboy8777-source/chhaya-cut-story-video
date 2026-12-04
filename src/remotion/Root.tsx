import React from "react";
import { Composition } from "remotion";
import { Episode, defaultEpisodeProps } from "./Episode";
import { DURATION } from "./director";
import { FPS, H, W } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition id="Episode" component={Episode} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={defaultEpisodeProps} />
);
