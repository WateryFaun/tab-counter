// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
import {Composition, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
const DemaraFilmAudio = () => (<><DemaraFilm /><Audio src={staticFile('demara-audio-final.mp3')} /></>);
import {Video, TOTAL} from './engine/render/Video';
import {CharacterSheet} from './engine/chars/sheet';
import {CharacterGaugeTest} from './engine/chars/gauge-test';
import {OrbitTest720, OrbitAngles, ORBIT_FRAMES} from './engine/chars/orbit-test';
import {SumurKering, TOTAL as SUMUR_TOTAL} from './videos/sumur-kering/SumurKering';
import {KoboiRick, TOTAL as KOBOI_TOTAL} from './videos/koboi-rick/KoboiRick';
import {DemaraFilm, DemaraPreview, TOTAL as DEMARA_TOTAL, PREVIEW_TOTAL as DEMARA_PREVIEW_TOTAL} from './videos/demara/Demara';
export const Root = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={540} height={960} />
  <Composition id="Video720" component={Video} durationInFrames={TOTAL} fps={30} width={720} height={1280} />
  <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={1} fps={30} width={1280} height={2280} />
  <Composition id="CharacterGaugeTest" component={CharacterGaugeTest} durationInFrames={150} fps={30} width={720} height={1280} />
  <Composition id="OrbitTest720" component={OrbitTest720} durationInFrames={ORBIT_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="OrbitAngles" component={OrbitAngles} durationInFrames={1} fps={30} width={1600} height={620} />
  <Composition id="SumurKering720" component={SumurKering} durationInFrames={SUMUR_TOTAL} fps={30} width={720} height={1280} />
  <Composition id="KoboiRick720" component={KoboiRick} durationInFrames={KOBOI_TOTAL} fps={30} width={720} height={1280} />
  <Composition id="Demara720" component={DemaraFilmAudio} durationInFrames={DEMARA_TOTAL} fps={30} width={720} height={1280} />
  <Composition id="DemaraPreview720" component={DemaraPreview} durationInFrames={DEMARA_PREVIEW_TOTAL} fps={30} width={720} height={1280} />
</>);
