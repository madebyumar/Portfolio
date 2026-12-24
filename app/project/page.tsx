import { permanentRedirect } from 'next/navigation'

/** The project index lives at /work. */
export default function ProjectIndexPage() {
  permanentRedirect('/work')
}
