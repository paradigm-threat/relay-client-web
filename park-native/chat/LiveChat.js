/**
 * Legacy mesh LiveChat stub — retired.
 * Clevertree Chat owns the room; old data-relay-park-native=fb-live-chat mounts
 * should not resurrect mesh LiveChat UI.
 */
import React from 'react'

export default function LiveChat() {
  return (
    <div
      className="fb-live-chat-host"
      data-relay-park-native="fb-live-chat"
      data-ct-retired="livechat"
    />
  )
}
