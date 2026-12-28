import {Composition, registerRoot} from 'remotion';
import ear from '../../projects/PRJ-004_The-Other-Earbud/project.json';
import {Earbud} from '../../projects/PRJ-004_The-Other-Earbud/src/Composition';
import waktu from '../../projects/PRJ-003_WAKTU/project.json';
import {Waktu} from '../../projects/PRJ-003_WAKTU/src/Composition';
import project from '../../projects/PRJ-001_Studio-Render-Test/project.json';
import {StudioRenderTest} from '../../projects/PRJ-001_Studio-Render-Test/src/Composition';
import voltix from '../../projects/PRJ-002_VOLTIX-Energy-Drink/project.json';
import {Voltix} from '../../projects/PRJ-002_VOLTIX-Energy-Drink/src/Composition';

const Root = () => (
  <>
  <Composition id="The-Other-Earbud" component={Earbud} width={ear.resolution[0]} height={ear.resolution[1]} fps={ear.fps} durationInFrames={ear.duration*ear.fps} />
  <Composition id="WAKTU" component={Waktu} width={waktu.resolution[0]} height={waktu.resolution[1]} fps={waktu.fps} durationInFrames={waktu.duration*waktu.fps} />
  <Composition
    id="Studio-Render-Test"
    component={StudioRenderTest}
    width={project.resolution[0]}
    height={project.resolution[1]}
    fps={30}
    durationInFrames={Math.round(project.duration * project.fps)}
  />
  <Composition
    id="VOLTIX-Electric-Lime"
    component={Voltix}
    width={voltix.resolution[0]}
    height={voltix.resolution[1]}
    fps={voltix.fps}
    durationInFrames={Math.round(voltix.duration * voltix.fps)}
  />
  </>
);

registerRoot(Root);
