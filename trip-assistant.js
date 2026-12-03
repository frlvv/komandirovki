window.tripAssistant = (() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const margin = 12;
  let panel, avatar, bubble, button, mountedAvatar, anchor, anchorPoint, lastAvatarBounds, travel;
  let entrance = [];
  let x = 0, y = 0, trailX = 0, trailY = 0;
  let frame = 0, previousTime = 0, drag, suppressClick = false;
  let initialScrollX = 0, initialScrollY = 0;

  function position(left, top, tilted = false) {
    const {clientWidth, clientHeight} = document.documentElement;
    const docked = panel.classList.contains('is-docked');
    const narrow = clientWidth < 640;
    const edgeX = docked ? (narrow ? 24 : 44) : tilted ? 18 : 24;
    const edgeY = docked ? (narrow ? 28 : 40) : tilted ? 24 : margin;
    x = Math.max(edgeX, Math.min(left, clientWidth - panel.offsetWidth - edgeX));
    y = Math.max(edgeY, Math.min(top, clientHeight - panel.offsetHeight - edgeY));
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
  }

  function placeByAnchor() {
    if (!anchorPoint || !anchor?.isConnected) {
      panel.classList.add('is-docked');
      position(innerWidth, innerHeight);
      return;
    }
    const bounds = anchor.getBoundingClientRect();
    const clickX = bounds.left + bounds.width * anchorPoint.x;
    const clickY = bounds.top + bounds.height * anchorPoint.y;
    const opensRight = clickX - avatar.offsetWidth / 2 + panel.offsetWidth + 24 <= document.documentElement.clientWidth;
    panel.classList.remove('align-action-end');
    panel.classList.toggle('avatar-on-right', !opensRight);
    panel.classList.toggle('leans-right', opensRight);
    const clearance = motion.matches ? 12 : 22;
    const left = opensRight ? clickX - avatar.offsetWidth / 2 : clickX - panel.offsetWidth + avatar.offsetWidth / 2;
    position(left, clickY - panel.offsetHeight - clearance, !motion.matches);
  }

  function resetMessageLook() {
    bubble?.style.removeProperty('--message-x');
    bubble?.style.removeProperty('--message-y');
  }

  function updateMessageLook(event) {
    if (!bubble || drag || motion.matches || event.pointerType === 'touch') return;
    const {left, top} = panel.matches('.is-inline') ? panel.getBoundingClientRect() : {left:x, top:y};
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const localX = event.clientX - left;
    const localY = event.clientY - top;
    // Use the stationary panel bounds, so the moving children cannot trigger
    // repeated enter/leave near a button edge.
    if (localX >= -16 && localX <= width + 16 && localY >= -16 && localY <= height + 16) {
      resetMessageLook();
      return;
    }
    const dx = Math.max(-1, Math.min(1, (localX - width / 2) / 430));
    const dy = Math.max(-1, Math.min(1, (localY - height / 2) / 350));
    bubble.style.setProperty('--message-x', `${(dx * 1.15).toFixed(2)}px`);
    bubble.style.setProperty('--message-y', `${(dy * .85).toFixed(2)}px`);
  }

  function revealContents() {
    entrance.forEach(animation => animation.cancel());
    entrance = [];
    const actions = button?.closest(".assistant-trip-options") || button;
    if (actions) actions.inert = false;
  }

  function showEntrance() {
    if (motion.matches) return;
    const message = bubble?.querySelector('p');
    if (!message) return;
    const reveal = (element, delay) => element.animate([
      {opacity: 0, scale: '.92', transform: 'translateX(-8px)'},
      {opacity: 1, scale: '1', transform: 'translateX(0)'},
    ], {delay, duration: 150, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards'});
    entrance = [reveal(message, 90)];
    if (!button) return;
    const action = button.closest(".assistant-trip-options") || button;
    action.inert = true;
    entrance.push(reveal(action, 150));
    void entrance[1].finished.then(() => { action.inert = false; }, () => {});
  }

  function dock() {
    if (!panel || drag || panel.matches('.is-docked,.is-inline')) return;
    const previous = avatar.getBoundingClientRect();
    revealContents();
    panel.classList.remove('align-action-end', 'avatar-on-right', 'leans-right');
    panel.classList.add('is-docked');
    position(innerWidth, innerHeight);
    moveAvatar(previous);
  }

  function catchUp(time) {
    const elapsed = previousTime ? Math.min(50, time - previousTime) : 16;
    previousTime = time;
    const lag = Math.exp(-elapsed / 64);
    trailX *= lag;
    trailY *= lag;
    bubble.style.translate = `${trailX}px ${trailY}px`;
    if (button) {
      button.style.setProperty('--drag-x', `${trailX * .2}px`);
      button.style.setProperty('--drag-y', `${trailY * .2}px`);
    }
    if (Math.hypot(trailX, trailY) > .25) {
      frame = requestAnimationFrame(catchUp);
    } else {
      frame = previousTime = trailX = trailY = 0;
      bubble.style.translate = '';
      button?.style.removeProperty('--drag-x');
      button?.style.removeProperty('--drag-y');
    }
  }

  function startDrag(event) {
    if (event.button !== 0 || drag || panel.matches('.is-inline')) return;
    travel?.cancel();
    const style = getComputedStyle(panel);
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY,
      left: parseFloat(style.left), top: parseFloat(style.top), moved: false };
    suppressClick = false;
    resetMessageLook();
  }

  function moveDrag(event) {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      suppressClick = true;
      avatar.setPointerCapture(event.pointerId);
      revealContents();
      panel.classList.add('is-dragging', 'was-dragged');
      if (panel.classList.contains('is-docked')) {
        panel.classList.add('avatar-on-right');
        panel.classList.remove('is-docked');
      }
    }
    const oldX = x, oldY = y;
    position(drag.left + dx, drag.top + dy);
    if (motion.matches || !bubble) return;
    trailX = Math.max(-30, Math.min(30, trailX + oldX - x));
    trailY = Math.max(-24, Math.min(24, trailY + oldY - y));
    if (!frame) frame = requestAnimationFrame(catchUp);
  }

  function endDrag(event) {
    if (event.pointerId !== drag?.id) return;
    drag = null;
    panel.classList.remove('is-dragging');
  }

  window.addEventListener('pointermove', event => {
    moveDrag(event);
    updateMessageLook(event);
  }, {passive:true});
  document.addEventListener('pointerleave', resetMessageLook);
  window.addEventListener('blur', resetMessageLook);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('scroll', event => {
    if (event.target !== document || scrollX !== initialScrollX || scrollY !== initialScrollY) dock();
  }, {capture:true, passive:true});
  window.addEventListener('wheel', event => {
    if (!panel?.contains(event.target)) dock();
  }, {passive:true});
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-action^="pick-"], [data-action^="go-step"]')) return;
    if (!panel?.contains(event.target)) dock();
  }, true);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      travel?.cancel();
      revealContents();
      resetMessageLook();
    }
  });
  window.addEventListener('resize', () => {
    if (!panel || panel.matches('.is-inline')) return;
    if (panel.classList.contains('is-docked')) position(innerWidth, innerHeight);
    else if (panel.classList.contains('was-dragged')) position(x, y);
    else placeByAnchor();
  });

  const anchorObserver = new ResizeObserver(() => {
    if (panel && !panel.matches('.is-docked,.is-inline,.was-dragged')) placeByAnchor();
  });

  function moveAvatar(previous) {
    if (!previous || motion.matches) return;
    travel?.cancel();
    const next = avatar.getBoundingClientRect();
    if (!next.width || !next.height || !previous.width || !previous.height) return;
    const {clientWidth, clientHeight} = document.documentElement;
    const visible = bounds => bounds.right > 0 && bounds.bottom > 0 &&
      bounds.left < clientWidth && bounds.top < clientHeight;
    const wasVisible = visible(previous);
    if (!wasVisible && !visible(next)) return;
    const oldCenterX = previous.left + previous.width / 2;
    const oldCenterY = previous.top + previous.height / 2;
    const startX = wasVisible ? oldCenterX : Math.max(24, Math.min(oldCenterX, clientWidth - 24));
    const startY = wasVisible ? oldCenterY : Math.max(24, Math.min(oldCenterY, clientHeight - 24));
    const left = startX - next.left - next.width / 2;
    const top = startY - next.top - next.height / 2;
    const scale = previous.width / next.width;
    if (Math.hypot(left, top) < 3 && Math.abs(scale - 1) < .02) return;
    travel = avatar.animate([
      {translate: `${left}px ${top}px`, scale},
      {translate: '0 0', scale:1},
    ], {duration: 340, easing: 'cubic-bezier(.22,.72,.22,1)'});
    return travel;
  }

  return {
    dock,
    blocksHover(event) {
      if (!panel?.isConnected || !panel.classList.contains('is-positioned')) return false;
      const rect = panel.getBoundingClientRect();
      return event.clientX >= rect.left - 44 && event.clientX <= rect.right + 26 &&
        event.clientY >= rect.top - 22 && event.clientY <= rect.bottom + 22;
    },
    blocksDirectionHover(event, activeRoute) {
      if (!panel?.isConnected || !panel.classList.contains('is-positioned') || !activeRoute) return false;
      const rect = panel.getBoundingClientRect();
      const left = Math.max(rect.left - 132, Math.min(rect.left - 24, activeRoute.getBoundingClientRect().left));
      if (event.clientX < left || event.clientX >= rect.left) return false;
      const ratio = (event.clientX - left) / (rect.left - left);
      const center = rect.top + rect.height / 2;
      return Math.abs(event.clientY - center) <= 12 + ratio * (rect.height / 2 + 8);
    },
    capture() {
      if (!avatar?.isConnected) return false;
      lastAvatarBounds ??= avatar.getBoundingClientRect();
      return true;
    },
    reanchor() {
      if (!panel || !anchorPoint || !panel.matches('.is-docked,.was-dragged')) return;
      const previous = avatar.getBoundingClientRect();
      panel.classList.remove('is-docked', 'was-dragged', 'avatar-on-right');
      initialScrollX = scrollX;
      initialScrollY = scrollY;
      placeByAnchor();
      moveAvatar(previous);
    },
    sync(next, nextAnchor, nextPoint = null) {
      anchorPoint = nextPoint;
      const previous = lastAvatarBounds;
      lastAvatarBounds = null;
      if (anchor !== nextAnchor) {
        anchorObserver.disconnect();
        anchor = nextAnchor;
        if (anchor && !next?.matches('.is-inline')) {
          anchorObserver.observe(anchor);
          const card = anchor.closest('.flight-route,.hotel-card');
          if (card) anchorObserver.observe(card);
        }
      }
      if (next && panel?.dataset.assistantKey === next.dataset.assistantKey) {
        if (next !== panel) next.replaceWith(panel);
        if (!panel.matches('.was-dragged,.is-inline')) {
          if (!anchorPoint || !panel.classList.contains('is-docked')) placeByAnchor();
        }
        moveAvatar(previous);
        return;
      }
      cancelAnimationFrame(frame);
      revealContents();
      frame = previousTime = trailX = trailY = 0;
      drag = null;
      suppressClick = false;
      panel = next;
      if (!panel) {
        travel?.cancel();
        mountedAvatar?.unmount();
        mountedAvatar = null;
        avatar = bubble = button = null;
        return;
      }

      const slot = panel.querySelector('.trip-avatar');
      const reused = Boolean(mountedAvatar);
      if (reused) slot.replaceWith(avatar);
      else avatar = slot;
      bubble = panel.querySelector('.trip-assistant');
      button = bubble?.querySelector('.btn-primary') || bubble?.querySelector('button');
      initialScrollX = scrollX;
      initialScrollY = scrollY;
      const inline = panel.matches('.is-inline');
      if (!inline) placeByAnchor();
      panel.classList.add('is-positioned');
      const mood = panel.dataset.avatarMood || 'neutral';
      if (reused) {
        mountedAvatar.setMood(mood);
        const flight = moveAvatar(previous);
        const screen = panel.closest('.trip-status-screen');
        if (flight && screen) {
          const content = screen.querySelectorAll('.trip-status-intro > :not(.status-assistant), .trip-status-card, .trip-status-details');
          const delay = flight.effect.getTiming().duration;
          content.forEach((element, index) => {
            element.animate([
              {opacity:0, translate:'0 12px', scale:.985},
              {opacity:1, translate:'0 0', scale:1},
            ], {delay:delay + index * 38, duration:210, easing:'cubic-bezier(.22,.72,.22,1)', fill:'backwards'});
          });
        }
      } else {
        showEntrance();
        avatar.addEventListener('pointerdown', startDrag);
        avatar.addEventListener('click', event => {
          if (!suppressClick) return;
          suppressClick = false;
          event.stopPropagation();
        }, true);
        mountedAvatar = window.mountTripAvatar?.(avatar, {mood});
      }
    },
  };
})();
