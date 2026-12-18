import {
  FC,
  PointerEvent as ReactPointerEvent,
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import type { OperatorStats } from '../data/types';
import { usePrefersReducedMotion } from '../story/motion';
import { useScaleVar } from '../story/use-scale-var';
import { CollectibleCard } from './collectible-card';
import {
  CARD_W,
  Closeup,
  CloseupMount,
  Edge,
  Entrance,
  type EntranceKind,
  Foil,
  Glare,
  Grating,
  HitArea,
  HomeSlot,
  Optics,
  Scale,
  Spectrum,
  Sweep,
  Target,
  Turn,
} from './interactive-card.styles';

const FOIL_PROPS = ['--mx', '--my', '--rx', '--ry', '--foil-angle', '--lean'];
const DRAG_PX = 10;
const TOUCH_TILT_LIMIT = 14;
const ZOOM_TIMING: KeyframeAnimationOptions = {
  duration: 400,
  easing: 'cubic-bezier(.18,.77,.25,1)',
  fill: 'forwards',
};

const resetTilt = (target: HTMLElement) => {
  target.dataset.tracking = 'false';
  FOIL_PROPS.forEach((prop) => target.style.removeProperty(prop));
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const limitTilt = (angle: number) =>
  Math.max(-TOUCH_TILT_LIMIT, Math.min(TOUCH_TILT_LIMIT, angle));

type Press = {
  id: number;
  x: number;
  y: number;
  dragged: boolean;
  isTouch: boolean;
};

type TiltCardProps = {
  operator: OperatorStats;
  label: string;
  expanded?: boolean;
  onActivate: () => void;
  targetRef: RefObject<HTMLDivElement>;
  turnRef: RefObject<HTMLDivElement>;
  buttonRef?: RefObject<HTMLButtonElement>;
  tiltDisabled?: boolean;
  locked?: boolean;
  entrance?: EntranceKind;
  onEntranceEnd?: () => void;
};

const TiltCard: FC<TiltCardProps> = ({
  operator,
  label,
  expanded,
  onActivate,
  targetRef,
  turnRef,
  buttonRef,
  tiltDisabled,
  locked,
  entrance,
  onEntranceEnd,
}) => {
  const reduced = usePrefersReducedMotion();
  const frame = useRef(0);
  const point = useRef({ x: 0, y: 0 });
  const bounds = useRef<DOMRect | null>(null);
  const press = useRef<Press | null>(null);
  const suppressClick = useRef(false);

  useScaleVar(targetRef, targetRef, '--scale', CARD_W);

  const clear = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    bounds.current = null;
    const target = targetRef.current;
    if (!target) return;
    resetTilt(target);
  }, [targetRef]);

  useEffect(() => clear, [clear]);

  const paint = useCallback(() => {
    frame.current = 0;
    const target = targetRef.current;
    if (!target) return;
    const rect = (bounds.current ??= target.getBoundingClientRect());
    if (!rect.width || !rect.height) return;
    const x = clamp01((point.current.x - rect.left) / rect.width);
    const y = clamp01((point.current.y - rect.top) / rect.height);
    const horizontal = x - 0.5;
    const vertical = y - 0.5;
    const finger = press.current?.isTouch ? press.current : null;
    const tiltX = finger
      ? (point.current.x - finger.x) / rect.width
      : horizontal;
    const tiltY = finger
      ? (point.current.y - finger.y) / rect.height
      : vertical;
    const rx = finger ? limitTilt(-tiltY * 28) : -tiltY * 31;
    const ry = finger ? limitTilt(tiltX * 32) : tiltX * 37;
    target.dataset.tracking = 'true';
    const settings: Record<string, string> = {
      '--mx': `${x * 100}%`,
      '--my': `${y * 100}%`,
      '--rx': `${rx}deg`,
      '--ry': `${ry}deg`,
      '--foil-angle': `${121 + horizontal * 56 - vertical * 24}deg`,
      '--lean': `${Math.min(1, Math.hypot(horizontal, vertical) * 1.55)}`,
    };
    Object.entries(settings).forEach(([prop, value]) =>
      target.style.setProperty(prop, value),
    );
  }, [targetRef]);

  const track = (event: ReactPointerEvent<HTMLElement>) => {
    const current = press.current;
    if (current?.id === event.pointerId) {
      current.dragged ||=
        Math.hypot(event.clientX - current.x, event.clientY - current.y) >
        DRAG_PX;
    }
    if (reduced || tiltDisabled || !event.isPrimary) return;
    if (event.pointerType !== 'mouse' && event.pointerId !== current?.id)
      return;
    point.current = { x: event.clientX, y: event.clientY };
    if (!frame.current) frame.current = requestAnimationFrame(paint);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    press.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragged: false,
      isTouch: event.pointerType === 'touch',
    };
    suppressClick.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    track(event);
  };

  const endPress = (
    event: ReactPointerEvent<HTMLButtonElement>,
    cancelled = false,
  ) => {
    const current = press.current;
    if (current?.id !== event.pointerId) return;
    const travel = Math.hypot(
      event.clientX - current.x,
      event.clientY - current.y,
    );
    suppressClick.current = cancelled || current.dragged || travel > DRAG_PX;
    press.current = null;
    if (event.pointerType !== 'mouse' || cancelled) clear();
  };

  return (
    <Target
      ref={targetRef}
      $expanded={expanded}
      data-interactive
      data-tracking="false"
      onPointerMove={track}
      onPointerLeave={clear}
    >
      <Entrance
        $entrance={entrance}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) onEntranceEnd?.();
        }}
      >
        <Turn ref={turnRef}>
          <Scale>
            <CollectibleCard operator={operator} />
            <Optics aria-hidden>
              <Foil />
              <Spectrum />
              <Grating />
              <Glare />
              <Edge />
              {entrance && <Sweep $entrance={entrance} />}
            </Optics>
          </Scale>
        </Turn>
      </Entrance>
      <HitArea
        ref={buttonRef}
        type="button"
        disabled={locked}
        aria-label={label}
        aria-haspopup={expanded ? undefined : 'dialog'}
        onPointerDown={onPointerDown}
        onPointerUp={(event) => endPress(event)}
        onPointerCancel={(event) => endPress(event, true)}
        onLostPointerCapture={(event) => endPress(event, true)}
        onClick={(event) => {
          if (event.detail !== 0 && suppressClick.current) return;
          onActivate();
        }}
      />
    </Target>
  );
};

type CardStageProps = {
  operator: OperatorStats;
  entrance?: EntranceKind;
  slotWidth?: string;
};

type Phase = 'closed' | 'opening' | 'open' | 'closing';

export const CardStage: FC<CardStageProps> = ({
  operator,
  entrance = 'deal',
  slotWidth,
}) => {
  const reduced = usePrefersReducedMotion();
  const [entered, setEntered] = useState(entrance !== 'reveal');
  const revealed = entered || reduced;
  const [phase, setPhase] = useState<Phase>('closed');
  const homeTarget = useRef<HTMLDivElement>(null);
  const homeTurn = useRef<HTMLDivElement>(null);
  const homeButton = useRef<HTMLButtonElement>(null);
  const closeupTarget = useRef<HTMLDivElement>(null);
  const closeupTurn = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const fromRect = useRef<DOMRect>();
  const fromPose = useRef('none');
  const animations = useRef<Animation[]>([]);

  const stopAnimations = () => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  };

  const offset = (rect: DOMRect, layout: DOMRect) => {
    const dx = rect.left + rect.width / 2 - layout.left - layout.width / 2;
    const dy = rect.top + rect.height / 2 - layout.top - layout.height / 2;
    return `translate(${dx}px, ${dy}px) scale(${rect.width / layout.width})`;
  };

  const zoom = (
    from: DOMRect,
    to: DOMRect,
    fromPose: string,
    toPose: string,
    done: () => void,
  ) => {
    const turn = closeupTurn.current;
    const current = mount.current;
    if (!turn || !current) return done();
    const layout = current.getBoundingClientRect();
    const motion = current.animate(
      [{ transform: offset(from, layout) }, { transform: offset(to, layout) }],
      ZOOM_TIMING,
    );
    const poseMotion = turn.animate(
      [{ transform: fromPose }, { transform: toPose }],
      ZOOM_TIMING,
    );
    animations.current = [motion, poseMotion];
    motion.finished.then(done, () => undefined);
  };

  const open = () => {
    const target = homeTarget.current;
    if (!target || !homeTurn.current || phase !== 'closed') return;
    fromRect.current = target.getBoundingClientRect();
    fromPose.current = getComputedStyle(homeTurn.current).transform;
    resetTilt(target);
    setPhase('opening');
  };

  useEffect(() => {
    if (phase !== 'opening') return;
    const element = dialog.current;
    const from = fromRect.current;
    const current = mount.current;
    if (!element || !from || !current) return;
    element.showModal();
    if (reduced) {
      setPhase('open');
      return;
    }
    const turn = closeupTurn.current;
    zoom(
      from,
      current.getBoundingClientRect(),
      fromPose.current,
      turn ? getComputedStyle(turn).transform : 'none',
      () => {
        stopAnimations();
        setPhase('open');
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const finishClose = useCallback(() => {
    stopAnimations();
    flushSync(() => setPhase('closed'));
    dialog.current?.close();
    homeButton.current?.focus({ preventScroll: true });
  }, []);

  const dismiss = useCallback(() => {
    if (phase !== 'opening' && phase !== 'open') return;
    const home = homeTarget.current;
    const current = mount.current;
    const turn = closeupTurn.current;
    const homeRest = homeTurn.current;
    if (!home || !current || !turn || !homeRest) return;
    const from = current.getBoundingClientRect();
    const pose = getComputedStyle(turn).transform;
    if (closeupTarget.current) resetTilt(closeupTarget.current);
    homeRest.getAnimations().forEach((animation) => animation.finish());
    const restPose = getComputedStyle(homeRest).transform;
    stopAnimations();
    setPhase('closing');
    if (reduced) return finishClose();
    zoom(from, home.getBoundingClientRect(), pose, restPose, finishClose);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reduced, finishClose]);

  useEffect(() => stopAnimations, []);

  const isOpen = phase !== 'closed';

  return (
    <>
      <HomeSlot $hidden={isOpen} $width={slotWidth}>
        <TiltCard
          operator={operator}
          label="Take a closer look at the collectible"
          onActivate={open}
          targetRef={homeTarget}
          turnRef={homeTurn}
          buttonRef={homeButton}
          tiltDisabled={isOpen || !revealed}
          locked={!revealed}
          entrance={entrance}
          onEntranceEnd={() => setEntered(true)}
        />
      </HomeSlot>
      <Closeup
        ref={dialog}
        data-interactive
        data-closing={phase === 'closing'}
        data-zooming={phase === 'opening' || phase === 'closing'}
        aria-label="Collectible closeup"
        onClick={(event) => {
          if (event.target === dialog.current) dismiss();
        }}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
      >
        <CloseupMount ref={mount}>
          {isOpen && (
            <TiltCard
              operator={operator}
              expanded
              label="Return to the story"
              onActivate={dismiss}
              targetRef={closeupTarget}
              turnRef={closeupTurn}
              tiltDisabled={phase !== 'open'}
            />
          )}
        </CloseupMount>
      </Closeup>
    </>
  );
};
