import i18next from "i18next";
import { initReactI18next, Translation } from 'react-i18next';
import en from './../public/locales/en/translation.json';
import ru from './../public/locales/ru/translation.json';
import uz from './../public/locales/uz/translation.json';

i18next
    .use(initReactI18next)
    .init({
        fallbackLng: 'ru',
        debug: true,
        interpolation: {
            escapeValue: true
        },
        resources: {
            en: {
                translation: en
            },
            ru: {
                translation: ru
            },
            uz: {
                translation: uz
            }
        }
    })

export default i18next;