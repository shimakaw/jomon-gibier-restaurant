import Title from './pages/Title';
import Hub from './pages/Hub';
import Forest from './pages/Forest';
import Hunting from './pages/Hunting';
import Butchering from './pages/Butchering';
import Cooking from './pages/Cooking';
import Crafting from './pages/Crafting';
import Restaurant from './pages/Restaurant';
import TechTree from './pages/TechTree';
import Workers from './pages/Workers';
import Encyclopedia from './pages/Encyclopedia';
import Storage from './pages/Storage';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Title": Title,
    "Hub": Hub,
    "Forest": Forest,
    "Hunting": Hunting,
    "Butchering": Butchering,
    "Cooking": Cooking,
    "Crafting": Crafting,
    "Restaurant": Restaurant,
    "TechTree": TechTree,
    "Workers": Workers,
    "Encyclopedia": Encyclopedia,
    "Storage": Storage,
}

export const pagesConfig = {
    mainPage: "Title",
    Pages: PAGES,
    Layout: __Layout,
};