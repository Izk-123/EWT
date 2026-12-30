import { Helmet } from 'react-helmet-async';
import HeroSection from '../../components/home_components/HeroSection'
import Header from '../../components/common/Header'
import ProjectMilestoneSection from '../../components/home_components/ProjectMilestoneSection'
import GuranteeSection from '../../components/home_components/GuranteeSection'
import SupportedLanguagesSection from '../../components/home_components/SupportedLanguagesSection'
import AnnouncementsSection from '../../components/home_components/AnnouncementsSection'
import ArticlesSection from '../../components/home_components/ArticlesSection'
import OrderTranslationSection from '../../components/home_components/OrderTranslationSection'
import TranslatorRegistrationSection from '../../components/home_components/TranslatorRegistrationSection'

const HomePage = () => {
  
  return(
    <>
    <Helmet>
        <title>Official Website—Earthwide Translations Ltd</title>
        <meta name="description" content="Find answers to common questions about Earthwide Translations — services, process, confidentiality, and why clients trust us globally." />
      </Helmet>
      <Header />
      <HeroSection />
      
<ProjectMilestoneSection 
  limit={3}
  showSeeMore={true}
  viewAllLink="/milestones"
  viewAllLabel="View All Milestones"
  eyebrow="Recent Projects"
  title="Latest <em>Milestones</em>"
  subtitle="A preview of the challenges we've solved."
/>
      <GuranteeSection />
      
      <AnnouncementsSection />
        <ArticlesSection />
      <SupportedLanguagesSection />
            <TranslatorRegistrationSection />
          
      <OrderTranslationSection />
      
    </>
    )
}

export default HomePage;