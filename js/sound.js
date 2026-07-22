class sound {
    constructor(name, type = "global", loop, x, y, z) {
        this.name = name;
        this.audio = new Audio(`./sfx/${name}.mp3`);
        this.audio.preload = 'auto';
        this.audio.loop = loop || false; // Loop the sound if specified
        this.audio.volume = 1.0; // Default volume
        this.type = type; // "global" or "local"
        this.x = x || 0; // X position for local sounds
        this.y = y || 0; // Y position for local sounds
        this.z = z || 0; // Z position for local sounds
    }

    play() {
        if (this.audio.paused) {
            this.audio.currentTime = 0; // Reset to start
            this.audio.play().catch(error => {});
        }
        return this; // Return this for method chaining
    }

    pause() {
        if (!this.audio.paused) {
            this.audio.pause();
        }
        return this;
    }

    stop() {
        this.audio.pause();
        this.audio.currentTime = 0; // Reset to start
        return this;
    }

    setVolume(volume, player) {
        if (this.type == "global")  {
            this.audio.volume = volume; // Set volume between 0.0 and 1.0
        }
        if (this.type == "local") {
            const distance = Math.sqrt(Math.pow(this.x - player.x, 2) + Math.pow(this.y - player.y, 2) + Math.pow(this.z - player.z, 2));
            const maxDistance = 7; // Maximum distance for full volume
            const volumeFactor = Math.max(0, Math.min(1, (maxDistance - distance) / maxDistance));

            this.audio.volume = volume * volumeFactor; // Adjust volume based on distance
        }
        return this;
    }
    
    isPlaying() {
        return !this.audio.paused;
    }
}