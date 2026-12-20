import { siGithub, siInstagram, siWhatsapp } from 'simple-icons'

/**
 * Single source of truth for public contact details and social profiles.
 * There is intentionally NO LinkedIn entry.
 */
export const contactDetails = {
  email: 'anthonylockj@gmail.com',
  phoneDisplay: '+261 32 83 181 80',
  phoneHref: 'tel:+261328318180',
  whatsappUrl: 'https://wa.me/261328318180',
  instagramHandle: 'anthony_s_dev',
  instagramUrl: 'https://www.instagram.com/anthony_s_dev/',
  githubHandle: 'KennYParK-167',
  githubUrl: 'https://github.com/KennYParK-167',
}

/**
 * Social profiles shown in the Hero and Footer.
 * `brand` is a Simple Icons object; the email icon (Lucide) is added in SocialLinks.vue.
 */
export const socials = [
  {
    id: 'github',
    href: contactDetails.githubUrl,
    brand: siGithub,
    external: true,
  },
  {
    id: 'instagram',
    href: contactDetails.instagramUrl,
    brand: siInstagram,
    external: true,
  },
  {
    id: 'whatsapp',
    href: contactDetails.whatsappUrl,
    brand: siWhatsapp,
    external: true,
  },
]
