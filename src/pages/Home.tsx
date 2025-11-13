import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import Hero from '../components/Hero';
import CTAButton from '../components/CTAButton';
import Carousel from '../components/Carousel';
import Tabs from '../components/Tabs';
import FAQ from '../components/FAQ';
import Testimonials from '../components/Testimonials';

const thoughtsCarousel = [
  "I'm smart enough to lead a team at work but can't decide what to eat. It's pathetic.",
  "Every meal feels like a small failure. I'm feeding everyone but myself.",
  '"You said you\'d handle lunch." "I did—there\'s chicken!" "I don\'t eat chicken!"',
];

const idealClientTabs = [
  {
    label: 'Single',
    content: `"Another late night at the office. I opened the fridge, stared at it, and closed it again. How can there be so much food and nothing to eat? Every night feels like a small failure: either I waste money on takeout I don't enjoy, or I settle for cereal because it's the only thing that doesn't require thought."`,
  },
  {
    label: 'A Couple',
    content: `"We fought again, over groceries this time. It's ridiculous how two intelligent adults can't seem to agree on food. I sneak extra snacks after midnight. Every Sunday turns into a negotiation about who gets what meals and who forgot to buy eggs."`,
  },
  {
    label: 'A Family',
    content: `"The kitchen looks like a storm hit it. Lunchboxes open, cereal spilled, my phone buzzing with work messages. The kids are arguing over who gets the last banana, and we still have no idea what's for dinner."`,
  },
];

const faqItems = [
  {
    question: 'How is Mealy different from generic recipe apps?',
    answer:
      'Mealy plans around you in real time—your preferences, your current fridge, and your schedule—so you skip decision-fatigue and get straight to cooking.',
  },
  {
    question: 'Do I have to enter everything manually?',
    answer:
      'No. You can speak your fridge/pantry items, type them, or later snap receipts/photos (OCR coming).',
  },
  {
    question: 'What diets and cuisines are supported?',
    answer:
      'Vegan, vegetarian, kosher, gluten-free, pescatarian, omnivore; cuisines including American, Italian, Mexican, Asian, Mediterranean, and more (choose up to 2).',
  },
  {
    question: "Will my family's preferences conflict?",
    answer:
      'Mealy reduces friction with smart lists and adaptable plans so everyone gets fed without five separate menus.',
  },
  {
    question: 'What does it cost?',
    answer:
      "We're piloting. Join the waitlist for early access and pricing updates.",
  },
];

const testimonials = [
  {
    text: "Even as a vegan, sometimes I don't know what I want to eat. With Mealy, it's no longer an issue.",
    author: 'A., Vegan Professional',
  },
  {
    text: "Our kids are picky eaters. With Mealy, we just have one grocery list, not five!",
    author: 'J. & M., Two-Career Parents',
  },
  {
    text: 'I used to just trash my leftovers. Who knew they could taste so good.',
    author: 'K., Tech Manager',
  },
];

export default function Home() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Hero
        title="What's cooking tonight, not 'what's for dinner?'."
        subtitle="Mealy transforms decision-fatigue into dinner-time flow."
        images={['/amitmealy.png', '/mealycouple.png', '/mealyfam.png']}
      >
        <CTAButton href="/signup" variant="primary">
          Sign Up
        </CTAButton>
        <CTAButton href="/login" variant="secondary">
          Login
        </CTAButton>
        <CTAButton href="/waitlist" variant="tertiary">
          Join Waitlist
        </CTAButton>
      </Hero>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-2xl uppercase tracking-wider text-[var(--accent)] font-semibold text-center mb-8">
          You're not alone
        </h2>
        <Carousel items={thoughtsCarousel} />
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-6">
            What Mealy Is
          </h2>
          <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
            <p>
              Mealy transforms "What's for dinner?" into "What's cooking tonight!" by
              eliminating the daily stress of meal planning so you can eat better, waste
              less, reclaim your time, and productivity.
            </p>
            <p>
              By taking over mundane meal planning tasks for busy professionals like you, we
              remove mental fatigue, stress, and decision-making around what to eat in
              real-time without delay!
            </p>
          </div>
        </div>
      </section>

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/mealyskillet.png)' }}>
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-left mb-12">
            Mealy's for Busy Professionals<br />
            Who Are...
          </h2>
          <Tabs tabs={idealClientTabs} />
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">
            How Mealy Works
          </h2>
          <div className="bg-white rounded-2xl shadow-sm p-8 md:p-12 mb-12">
            <img
              src="/HowThisWorks.png"
              alt="Mealy workflow illustration"
              className="w-full rounded-lg"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <CTAButton href="/signup" variant="primary">
              Sign Up!
            </CTAButton>
            <CTAButton href="/login" variant="secondary">
              Login
            </CTAButton>
            <CTAButton href="/waitlist" variant="secondary">
              Join Waitlist
            </CTAButton>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">
            Frequently Asked Questions
          </h2>
          <FAQ items={faqItems} />
        </div>
      </section>

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/cooked.png)', opacity: 0.55 }}>
        </div>
        <div className="absolute inset-0 bg-white/65 backdrop-blur-sm" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">
            What People Are Saying
          </h2>
          <Testimonials testimonials={testimonials} />
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Mealtime?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join busy professionals who've reclaimed their time and eliminated meal planning stress.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <CTAButton href="/signup" variant="primary">
              Get Started Now
            </CTAButton>
            <CTAButton href="/waitlist" variant="secondary">
              Join the Waitlist
            </CTAButton>
          </div>
        </div>
      </section>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 bg-[var(--accent)] text-white p-4 rounded-full shadow-lg hover:bg-[var(--accent-dark)] transition-all duration-300 hover:scale-110"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-6 h-6" />
        </button>
      )}
    </>
  );
}
