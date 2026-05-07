'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Locale = 'en' | 'ru';

const dict = {
  en: {
    'nav.home': 'Home',
    'nav.catalog': 'Catalog',
    'nav.subscriptions': 'Subscriptions',
    'nav.account': 'Account',
    'nav.signin': 'Sign in',
    'nav.signup': 'Get started',
    'nav.signout': 'Sign out',
    'home.hero.cta': 'Watch now',
    'home.hero.more': 'More info',
    'home.section.trending': 'Trending now',
    'home.section.new': 'New releases',
    'home.section.top': 'Top rated',
    'home.section.continue': 'Continue watching',
    'home.section.recommended': 'For you',
    'category.MOVIE': 'Movies',
    'category.SERIES': 'Series',
    'category.ANIMATION': 'Animation',
    'category.ANIME': 'Anime',
    'category.DOCUMENTARY': 'Documentary',
    'catalog.search': 'Search titles, actors…',
    'catalog.filters': 'Filters',
    'catalog.sort.newest': 'Newest',
    'catalog.sort.rating': 'Top rated',
    'catalog.sort.popular': 'Most popular',
    'catalog.sort.title': 'A → Z',
    'catalog.empty': 'No titles match your filters.',
    'plans.monthly': 'Monthly',
    'plans.yearly': 'Yearly',
    'plans.subscribe': 'Subscribe',
    'plans.current': 'Current plan',
    'auth.email': 'Email',
    'auth.phone': 'Phone',
    'auth.password': 'Password',
    'auth.confirm': 'Confirm password',
    'auth.signin': 'Sign in',
    'auth.signup': 'Create account',
    'auth.forgot': 'Forgot password?',
    'auth.have_account': 'Already have an account?',
    'auth.no_account': 'Don’t have an account?',
    'common.loading': 'Loading…',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.add': 'Add',
    'common.edit': 'Edit',
    'common.continue': 'Continue',
  },
  ru: {
    'nav.home': 'Главная',
    'nav.catalog': 'Каталог',
    'nav.subscriptions': 'Подписки',
    'nav.account': 'Аккаунт',
    'nav.signin': 'Войти',
    'nav.signup': 'Начать',
    'nav.signout': 'Выйти',
    'home.hero.cta': 'Смотреть',
    'home.hero.more': 'Подробнее',
    'home.section.trending': 'В тренде',
    'home.section.new': 'Новинки',
    'home.section.top': 'Топ рейтинг',
    'home.section.continue': 'Продолжить просмотр',
    'home.section.recommended': 'Для вас',
    'category.MOVIE': 'Фильмы',
    'category.SERIES': 'Сериалы',
    'category.ANIMATION': 'Мультфильмы',
    'category.ANIME': 'Аниме',
    'category.DOCUMENTARY': 'Документальные',
    'catalog.search': 'Поиск по названиям, актёрам…',
    'catalog.filters': 'Фильтры',
    'catalog.sort.newest': 'Новинки',
    'catalog.sort.rating': 'По рейтингу',
    'catalog.sort.popular': 'Популярные',
    'catalog.sort.title': 'А → Я',
    'catalog.empty': 'По заданным фильтрам ничего не найдено.',
    'plans.monthly': 'Помесячно',
    'plans.yearly': 'Ежегодно',
    'plans.subscribe': 'Оформить',
    'plans.current': 'Текущий план',
    'auth.email': 'Email',
    'auth.phone': 'Телефон',
    'auth.password': 'Пароль',
    'auth.confirm': 'Повторите пароль',
    'auth.signin': 'Войти',
    'auth.signup': 'Создать аккаунт',
    'auth.forgot': 'Забыли пароль?',
    'auth.have_account': 'Уже есть аккаунт?',
    'auth.no_account': 'Нет аккаунта?',
    'common.loading': 'Загрузка…',
    'common.save': 'Сохранить',
    'common.cancel': 'Отмена',
    'common.delete': 'Удалить',
    'common.add': 'Добавить',
    'common.edit': 'Редактировать',
    'common.continue': 'Продолжить',
  },
} as const;

type Key = keyof (typeof dict)['en'];

export const useLocale = create<{ locale: Locale; setLocale: (l: Locale) => void }>()(
  persist(
    (set) => ({
      locale: 'en',
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'mocco-locale' },
  ),
);

export function useT() {
  const { locale } = useLocale();
  return (key: Key): string => {
    return (dict[locale] as Record<Key, string>)[key] ?? key;
  };
}
