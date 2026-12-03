/**
 * 让一个滚动层只在自身范围内响应滚轮。
 * 到边界继续同向滚动时拦截并给 4px 回弹，不把滚轮交还给父级。
 */
export function guardScrollLayer(element             )             {
  let timer                    ;

  const bounce = (direction        )       => {
    element.style.transition = 'none';
    element.style.transform = `translateY(${direction * 4}px)`;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      element.style.transition = 'transform 120ms ease-out';
      element.style.transform = 'translateY(0)';
    }, 16);
  };

  const onWheel = (event            )       => {
    if (element.scrollHeight <= element.clientHeight + 1) return;
    const atTop = element.scrollTop <= 0;
    const atBottom =
      element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
    if ((atTop && event.deltaY < 0) || (atBottom && event.deltaY > 0)) {
      event.preventDefault();
      bounce(event.deltaY < 0 ? -1 : 1);
    }
  };

  element.addEventListener('wheel', onWheel, { passive: false });

  return () => {
    element.removeEventListener('wheel', onWheel);
    window.clearTimeout(timer);
    element.style.transform = '';
    element.style.transition = '';
  };
}
