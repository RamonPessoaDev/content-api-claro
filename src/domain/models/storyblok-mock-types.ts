export interface StoryblokMock {
  stories: Story[];
}

export interface Story {
  id: number;
  uuid: string;
  slug: string;
  name: string;
  content: StoryContent;
}

export interface StoryContent {
  _uid: string;
  component: string;
  hero?: HeroComponent;
  body?: BodyComponent[] | string;
  title?: string;
  image?: string;
}

export interface HeroComponent {
  _uid: string;
  component: string;
  title: string;
  subtitle?: string;
  image: string;
}

export interface BodyComponent {
  _uid: string;
  component: string;
  headline?: string;
  articles?: string[];
  title?: string;
  items?: string[];
  body?: string;
}

