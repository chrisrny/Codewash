import { globalStylesPart1 } from './styles/globalStylesPart1';
import { globalStylesPart2 } from './styles/globalStylesPart2';
import { globalStylesPart3 } from './styles/globalStylesPart3';
import { globalStylesPart4 } from './styles/globalStylesPart4';

const globalStyles = [globalStylesPart1, globalStylesPart2, globalStylesPart3, globalStylesPart4].join('\n');

const GlobalStyles = () => <style>{globalStyles}</style>;

export default GlobalStyles;
