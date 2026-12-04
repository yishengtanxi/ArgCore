// 独立服务端示例：不由当前静态前端导入，不产生任何启动请求。
export async function completeLessonText(runtimeServices, messages, options = {}) {
  const result = await runtimeServices.chatCompletion({
    messages,
    maxTokens: options.maxTokens,
    timeoutMs: options.timeoutMs,
    signal: options.signal
  });
  return result.content;
}
