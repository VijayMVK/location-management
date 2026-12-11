import { ApplicationRef, EnvironmentInjector } from '@angular/core';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { far } from '@fortawesome/free-regular-svg-icons';

import {
  faUser,
  faSort,
  faSortUp,
  faSortDown,
  faSync,
  faEye,
  faBan,
  faTimes,
  faArrowLeft,
  faArrowRight,
  faSave,
  faPlus,
  faPencilAlt,
  faBars,
  faHome,
  faThList,
  faUserPlus,
  faRoad,
  faTachometerAlt,
  faHeart,
  faList,
  faBell,
  faTasks,
  faBook,
  faHdd,
  faFlag,
  faWrench,
  faClock,
  faCloud,
  faSignOutAlt,
  faSignInAlt,
  faCalendarAlt,
  faSearch,
  faTrashAlt,
  faAsterisk,
  faEdit,
  faPlusCircle,
  faMinusCircle,
  faExclamation,
  faExpandArrowsAlt,
  faLayerGroup,
  faFileImport,
  faCheck,
  faDownload,
  faUpload,
  faUndo,
  faEnvelope,
  faCogs,
  faSadTear,
  faFileExcel,
  faCheckSquare,
  faExclamationTriangle,
  faLink,
  faSitemap,
  faArrowAltCircleRight,
  faArrowUp,
  faNewspaper,
  faExternalLinkAlt,
  faTools,
  faArchive,
  faAlignCenter,
  faBuilding,
  faShareSquare,
  faCopy,
  faListUl,
  faInfoCircle,
  faUsers,
  faThumbsUp,
  faReply,
  faFilter,
  faFilePdf,
  faStream,
  faStoreAlt,
  faRedo,
  faCamera,
  faFile,
  faSliders,
  faEquals,
  faSquareXmark,
} from '@fortawesome/free-solid-svg-icons';

import { registerIcons } from './font-awesome-icons';

describe('registerIcons', () => {
  let applicationRefMock: ApplicationRef;
  let environmentInjectorMock: jest.Mocked<EnvironmentInjector>;
  let faIconLibraryMock: jest.Mocked<FaIconLibrary>;

  beforeEach(() => {
    faIconLibraryMock = {
      addIcons: jest.fn(),
      addIconPacks: jest.fn(),
    } as unknown as jest.Mocked<FaIconLibrary>;

    environmentInjectorMock = {
      get: jest.fn().mockReturnValue(faIconLibraryMock),
      runInContext: jest.fn(),
      destroy: jest.fn(),
    } as unknown as jest.Mocked<EnvironmentInjector>;

    applicationRefMock = {
      injector: environmentInjectorMock,
    } as unknown as ApplicationRef;
  });

  it('should retrieve FaIconLibrary from injector and register all icons', () => {
    const expectedIcons = [
      faUser,
      faSort,
      faSortUp,
      faSortDown,
      faSync,
      faEye,
      faBan,
      faTimes,
      faArrowLeft,
      faArrowRight,
      faSave,
      faPlus,
      faPencilAlt,
      faBars,
      faHome,
      faThList,
      faUserPlus,
      faRoad,
      faTachometerAlt,
      faHeart,
      faList,
      faBell,
      faTasks,
      faBook,
      faHdd,
      faFlag,
      faWrench,
      faClock,
      faCloud,
      faSignOutAlt,
      faSignInAlt,
      faCalendarAlt,
      faSearch,
      faTrashAlt,
      faAsterisk,
      faEdit,
      faPlusCircle,
      faMinusCircle,
      faExclamation,
      faExpandArrowsAlt,
      faLayerGroup,
      faFileImport,
      faCheck,
      faDownload,
      faUpload,
      faUndo,
      faEnvelope,
      faCogs,
      faSadTear,
      faFileExcel,
      faCheckSquare,
      faExclamationTriangle,
      faLink,
      faSitemap,
      faArrowAltCircleRight,
      faArrowUp,
      faNewspaper,
      faExternalLinkAlt,
      faTools,
      faArchive,
      faAlignCenter,
      faBuilding,
      faShareSquare,
      faCopy,
      faListUl,
      faInfoCircle,
      faUsers,
      faThumbsUp,
      faReply,
      faFilter,
      faFilePdf,
      faStream,
      faStoreAlt,
      faRedo,
      faCamera,
      faFile,
      faFileImport,
      faSliders,
      faEquals,
      faSquareXmark,
    ];

    registerIcons(applicationRefMock);

    expect(environmentInjectorMock.get).toHaveBeenCalledTimes(1);
    expect(environmentInjectorMock.get).toHaveBeenCalledWith(FaIconLibrary);

    expect(faIconLibraryMock.addIconPacks).toHaveBeenCalledTimes(1);
    expect(faIconLibraryMock.addIconPacks).toHaveBeenCalledWith(far);

    expect(faIconLibraryMock.addIcons).toHaveBeenCalledTimes(expectedIcons.length);
    expectedIcons.forEach((icon, index) => {
      expect(faIconLibraryMock.addIcons).toHaveBeenNthCalledWith(index + 1, icon);
    });
  });
});