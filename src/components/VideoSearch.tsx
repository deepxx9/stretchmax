import { ExternalLink, Search } from 'lucide-react'
import { googleSearch, youtubeSearch } from '../data/diagrams'

/** "No video here? Search for one" links. */
export function VideoSearch({ name, lead }: { name: string; lead?: string }) {
  return (
    <div className="video-search">
      <Search size={20} aria-hidden="true" strokeWidth={2.5} />
      <p>
        {lead ?? 'Want to see it moving?'} There’s very likely a video of <strong>{name}</strong> on YouTube.
      </p>
      <div className="video-search-links">
        <a className="btn" href={youtubeSearch(name)} target="_blank" rel="noreferrer">
          YouTube <ExternalLink size={14} aria-hidden="true" />
        </a>
        <a className="btn" href={googleSearch(name)} target="_blank" rel="noreferrer">
          Google <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

export function ExperimentalNote() {
  return (
    <p className="experimental-note">
      <span className="tag is-toned tone-yellow">Experimental</span>
      <span>
        These diagrams are drawn by StretchMax with a 3D mannequin. They haven’t been fully fact-checked and they’re not a substitute for a
        video or a physio showing you in person.
      </span>
    </p>
  )
}
