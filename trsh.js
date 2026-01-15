class Trsh{
  constructor(){
    this.author = 'Trsh';
  }

  async handleCommandwithstatic(commandName) {
        // Process the command
        const command = commandName.trim().toLowerCase();
        const args = command.split(' ');
        const cmds = args[0].trim().toLowerCase();

        const allowedCommands = ['login', 'register', '2048'];

        // Handle input callback (e.g., for interactive commands)
        if (this.inputCallback) {
            const callback = this.inputCallback;
            this.inputCallback = null;
            callback(command);
            return;
        }
        // If input is disabled, exit
        if (!this._inputEnabled) {
            this.element.style.cursor = 'not-allowed'; // Change cursor
            const messageElement = document.createElement('h1');
            messageElement.textContent = 'No ways';

            // Clear the previous content of outputElement
            this.outputElement.innerHTML = '';
            this.outputElement.appendChild(messageElement);

            this.displayOutput('⚠️ Input is disabled. You cannot type right now.');
            return;
        }

        // If user is logged in or the command is in the allowedCommands array
        if (true) { //(this.isLoggedIn  || allowedCommands.some(cmd => command.startsWith(cmd)) ) {
            // Initialize history for the active tab if it's not already present
            if (!Array.isArray(this.commandHistory[this.activeTab])) {
                this.commandHistory[this.activeTab] = [];
            }

            // Push command into history
            this.commandHistory[this.activeTab].push(command);
            this.historyIndex = this.commandHistory[this.activeTab].length;

            // Split command into command and options
            const [cmd, ...options] = command.trim().split(/\s+/);

            // Handle empty command
            if (cmd.toLowerCase() === '') {
                this.outputElement.value = '';
            } else if (this.commands[cmd]) {
                // Try executing registered command
                try {
                    await this.commands[cmd].execute(options, this); // Execute registered command
                } catch (error) {
                    const stackTrace = error.stack.split('\n');
                    const locationInfo = stackTrace[1].trim(); // Gets the location (line, file)
                    console.error(`Error executing command '${cmd}': ${error.message} \nLocation: ${locationInfo}`);
                    const match = locationInfo.match(/\((.*):(\d+):(\d+)\)/);
                    const file = match ? match[1] : 'unknown file';
                    const line = match ? match[2] : 'unknown line';
                    const col = match ? match[3] : 'unknown column';
                    const timestamp = new Date().toLocaleString();

                    const errorMessage = `Error executing command '${cmd}'`
                        + `Time: ${timestamp}`
                        + `Message: ${error.message}`
                        + `File: ${file}`
                        + `Line: ${line}, Column: ${col}`
                        + `Location:${locationInfo}`;

                    this.displayOutput(errorMessage);
                    // this.displayOutput(`Error executing command '${cmd}': ${error.message}  \nLocation: ${locationInfo}`);
                }
            } else {
                // Attempt to fetch command from backend
                try {
                    // this.displayOutput(` uncomment this to fetch command from backend otherwise it fetch from puclic `);
                    const commandExists = await this.fetchCommandFromBackend(cmd);
                    if (commandExists) {
                        // If command exists, dynamically execute it
                        await this.executeFetchedCommand(cmd, options);
                    } else if (commandExists === null) {
                        return null;
                    } else {
                        this.suggestCommand(cmd);
                    }
                } catch (error) {
                    this.displayOutput(`Error fetching or executing command '${cmd}': ${error.message}`);
                }
            }
        }

        // Clear input field after command execution
        this.inputElement.value = '';
        this.saveHistory();
    }

    loadScript(url) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.type = 'text/javascript';
        
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load: ${url}`));
        
        document.head.appendChild(script);
    });
  }
}
