import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Search, Tags, FileText, Zap, Shield, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    { icon: <FileText className="w-5 h-5" />, title: 'Save Anything', desc: 'Text, URLs, PDFs — capture knowledge from any source instantly' },
    { icon: <Sparkles className="w-5 h-5" />, title: 'Smart Summaries', desc: 'Auto-generates concise summaries and smart tags from your content' },
    { icon: <Search className="w-5 h-5" />, title: 'Natural Search', desc: 'Ask questions in plain English and find exactly what you need' },
    { icon: <Tags className="w-5 h-5" />, title: 'Smart Tags', desc: 'Intelligent tagging organizes your knowledge automatically' },
    { icon: <Zap className="w-5 h-5" />, title: 'Lightning Fast', desc: 'Instant load times and buttery smooth interactions' },
    { icon: <Shield className="w-5 h-5" />, title: 'Privacy First', desc: 'Your data stays yours with enterprise-grade row-level security' },
  ];

  const steps = [
    { num: '01', title: 'Capture', desc: 'Paste text, drop a URL, or upload a PDF' },
    { num: '02', title: 'Process', desc: 'Content is automatically summarized and tagged' },
    { num: '03', title: 'Ask & Find', desc: 'Search your knowledge with natural language' },
  ];

  return (
    <div className="min-h-screen bg-primary overflow-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Brain className="w-5 h-5 text-accent" />
          </div>
          <span className="text-text-primary font-display text-lg">Second Brain</span>
        </div>
        <button
          id="btn-landing-get-started"
          onClick={() => navigate('/auth')}
          className="flex items-center gap-1.5 px-4 py-2 bg-accent hover:bg-accent-hover text-primary font-medium text-sm rounded-lg transition-colors"
        >
          Get Started
          <ArrowRight className="w-4 h-4" />
        </button>
      </nav>

      {/* Hero */}
      <section className="relative max-w-6xl mx-auto px-6 pt-20 pb-32">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative text-center max-w-3xl mx-auto"
        >
          <h1 className="text-5xl md:text-7xl font-display text-text-primary mb-6 leading-[1.1]">
            Your knowledge,{' '}
            <span className="text-gradient">organized</span>{' '}
            effortlessly
          </h1>

          <p className="text-text-secondary text-lg md:text-xl mb-8 max-w-xl mx-auto leading-relaxed">
            Save anything. Get instant summaries and tags. Find everything with natural language search.
          </p>

          <div className="flex items-center justify-center gap-3">
            <button
              id="btn-hero-get-started"
              onClick={() => navigate('/auth')}
              className="flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-primary font-medium rounded-lg transition-all hover:shadow-lg hover:shadow-accent/20 group"
            >
              Start Building Your Brain
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </motion.div>

        {/* Preview mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="relative mt-16 max-w-4xl mx-auto"
        >
          <div className="relative border border-surface-border rounded-2xl overflow-hidden bg-surface shadow-2xl shadow-black/50">
            {/* Title bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-surface-border bg-primary/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <span className="text-text-muted text-xs font-mono ml-2">secondbrain.app</span>
            </div>
            {/* Content preview */}
            <div className="p-6 min-h-[300px] bg-primary">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { title: 'How React Hooks Work', tags: ['react', 'hooks'] },
                  { title: 'Machine Learning Basics', tags: ['ml', 'python'] },
                  { title: 'System Design Patterns', tags: ['architecture', 'scaling'] },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + i * 0.15 }}
                    className="p-4 bg-surface border border-surface-border rounded-xl"
                  >
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-2 h-2 rounded-full bg-accent/50" />
                      <span className="text-text-primary text-xs font-medium">{item.title}</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-2 bg-surface-hover rounded w-full" />
                      <div className="h-2 bg-surface-hover rounded w-4/5" />
                      <div className="h-2 bg-surface-hover rounded w-3/5" />
                    </div>
                    <div className="flex gap-1 mt-3">
                      {item.tags.map(tag => (
                        <span key={tag} className="px-1.5 py-0.5 bg-accent/10 text-accent text-[9px] font-mono rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
          {/* Glow effect under preview */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-accent/10 blur-3xl rounded-full" />
        </motion.div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-display text-text-primary mb-3">How it works</h2>
          <p className="text-text-secondary text-sm">Three simple steps to organize your knowledge</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative p-6 bg-surface border border-surface-border rounded-xl group hover:border-accent/20 transition-colors"
            >
              <span className="text-4xl font-display text-accent/20 group-hover:text-accent/40 transition-colors">
                {step.num}
              </span>
              <h3 className="text-text-primary text-lg font-display mt-2">{step.title}</h3>
              <p className="text-text-secondary text-sm mt-1">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-display text-text-primary mb-3">Everything you need</h2>
          <p className="text-text-secondary text-sm">Powerful features for modern knowledge management</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-5 bg-surface border border-surface-border rounded-xl hover:border-accent/20 transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent mb-3 group-hover:bg-accent/15 transition-colors">
                {feature.icon}
              </div>
              <h3 className="text-text-primary font-medium text-sm mb-1">{feature.title}</h3>
              <p className="text-text-secondary text-xs leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="relative text-center p-12 bg-surface border border-surface-border rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
          <div className="relative">
            <h2 className="text-3xl font-display text-text-primary mb-3">
              Ready to get started?
            </h2>
            <p className="text-text-secondary text-sm mb-6">
              Start for free. No credit card required.
            </p>
            <button
              id="btn-cta-get-started"
              onClick={() => navigate('/auth')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-primary font-medium rounded-lg transition-all hover:shadow-lg hover:shadow-accent/20 group"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-center">
          <div className="flex items-center gap-2 text-text-muted text-xs">
            <Brain className="w-4 h-4" />
            Second Brain
          </div>
        </div>
      </footer>
    </div>
  );
}
