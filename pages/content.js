// pages/content.js
import React from 'react';
import YouTube from 'react-youtube';

export default function Content() {
  const opts = {
    height: '390',
    width: '640',
    playerVars: {
      autoplay: 1,
    },
  };

  const onReady = (event) => {
    event.target.pauseVideo();
  };

  return <YouTube videoId="2g811Eo7K8U" opts={opts} onReady={onReady} />;
}