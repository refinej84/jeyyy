document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const gameElement = document.getElementById('game');
    
    // Estado do jogo
    let history = [{
        squares: Array(9).fill(null),
        lastMove: null,
        winner: null,
        winningLine: null
    }];
    let stepNumber = 0;
    let xIsNext = true;
    let isAscending = true;
    
    // Inicializa o jogo
    initGame();
    
    function initGame() {
        render();
    }
    
    function calculateWinner(squares) {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // horizontais
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // verticais
            [0, 4, 8], [2, 4, 6]             // diagonais
        ];
        
        for (let i = 0; i < lines.length; i++) {
            const [a, b, c] = lines[i];
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
                return {
                    winner: squares[a],
                    winningLine: lines[i]
                };
            }
        }
        
        // Verifica empate
        if (squares.every(square => square !== null)) {
            return {
                winner: 'Empate',
                winningLine: null
            };
        }
        
        return {
            winner: null,
            winningLine: null
        };
    }
    
    function handleClick(i) {
        const currentHistory = history.slice(0, stepNumber + 1);
        const current = currentHistory[currentHistory.length - 1];
        const squares = current.squares.slice();
        
        // Se já tem vencedor ou quadrado já preenchido, não faz nada
        if (current.winner || squares[i]) {
            return;
        }
        
        // Preenche o quadrado
        squares[i] = xIsNext ? 'X' : 'O';
        
        // Calcula se há vencedor
        const result = calculateWinner(squares);
        
        // Adiciona ao histórico
        const newHistory = currentHistory.concat([{
            squares: squares,
            lastMove: i,
            winner: result.winner,
            winningLine: result.winningLine
        }]);
        
        history = newHistory;
        stepNumber = currentHistory.length;
        xIsNext = !xIsNext;
        
        render();
    }
    
    function jumpTo(step) {
        stepNumber = step;
        xIsNext = (step % 2) === 0;
        
        // Atualiza histórico para mostrar estado correto
        const newHistory = history.slice(0, step + 1);
        const current = newHistory[newHistory.length - 1];
        
        // Recalcula vencedor para este estado
        const result = calculateWinner(current.squares);
        current.winner = result.winner;
        current.winningLine = result.winningLine;
        
        history = newHistory;
        
        render();
    }
    
    function resetGame() {
        history = [{
            squares: Array(9).fill(null),
            lastMove: null,
            winner: null,
            winningLine: null
        }];
        stepNumber = 0;
        xIsNext = true;
        render();
    }
    
    function toggleSort() {
        isAscending = !isAscending;
        render();
    }
    
    function renderSquare(i, current) {
        const square = document.createElement('button');
        square.className = 'square';
        
        // Destaca quadrados vencedores
        if (current.winningLine && current.winningLine.includes(i)) {
            square.classList.add('winning-square');
        }
        
        // Adiciona dica visual para última jogada
        if (i === current.lastMove) {
            square.classList.add('last-move');
        }
        
        square.textContent = current.squares[i] || '';
        square.onclick = () => handleClick(i);
        
        // Desabilita se já tem vencedor
        if (current.winner) {
            square.disabled = true;
        }
        
        return square;
    }
    
    function renderBoard(current) {
        const board = document.createElement('div');
        board.className = 'board';
        
        // Cria 3 linhas
        for (let row = 0; row < 3; row++) {
            const rowElement = document.createElement('div');
            rowElement.className = 'board-row';
            
            // Cria 3 colunas por linha
            for (let col = 0; col < 3; col++) {
                const index = row * 3 + col;
                rowElement.appendChild(renderSquare(index, current));
            }
            
            board.appendChild(rowElement);
        }
        
        return board;
    }
    
    function renderStatus(current) {
        const status = document.createElement('div');
        status.className = 'status';
        
        let statusText;
        if (current.winner) {
            if (current.winner === 'Empate') {
                statusText = 'Deu velha! Empate!';
            } else {
                statusText = `Vencedor: ${current.winner}`;
            }
        } else {
            statusText = `Próximo jogador: ${xIsNext ? 'X' : 'O'}`;
        }
        
        status.textContent = statusText;
        return status;
    }
    
    function renderHistoryButtons() {
        const movesList = document.createElement('ol');
        movesList.start = 0;
        
        let historyToShow = history.slice();
        if (!isAscending) {
            historyToShow = historyToShow.slice().reverse();
        }
        
        historyToShow.forEach((step, moveIndex) => {
            const actualMove = isAscending ? moveIndex : history.length - 1 - moveIndex;
            const move = history[actualMove];
            
            const li = document.createElement('li');
            li.className = actualMove === stepNumber ? 'current-move' : '';
            
            const button = document.createElement('button');
            button.className = 'history-button';
            
            let description;
            if (actualMove === 0) {
                description = 'Voltar ao início';
            } else {
                const row = Math.floor(move.lastMove / 3);
                const col = move.lastMove % 3;
                const player = (actualMove % 2 === 0) ? 'O' : 'X';
                description = `Ir para a jogada #${actualMove} (${player}: ${row},${col})`;
            }
            
            button.textContent = description;
            button.onclick = () => jumpTo(actualMove);
            
            li.appendChild(button);
            movesList.appendChild(li);
        });
        
        return movesList;
    }
    
    function renderControls() {
        const controls = document.createElement('div');
        controls.className = 'controls';
        
        // Botão de reiniciar
        const resetButton = document.createElement('button');
        resetButton.className = 'reset-button';
        resetButton.textContent = 'Reiniciar Jogo';
        resetButton.onclick = resetGame;
        
        // Botão de ordenação
        const sortButton = document.createElement('button');
        sortButton.className = 'sort-button';
        sortButton.textContent = isAscending ? 'Ordenar ↓' : 'Ordenar ↑';
        sortButton.onclick = toggleSort;
        
        controls.appendChild(resetButton);
        controls.appendChild(sortButton);
        
        return controls;
    }
    
    function render() {
        const current = history[stepNumber];
        
        // Limpa o container
        gameElement.innerHTML = '';
        
        // Título
        const title = document.createElement('h1');
        title.textContent = 'Jogo da Velha';
        gameElement.appendChild(title);
        
        // Status
        gameElement.appendChild(renderStatus(current));
        
        // Container principal
        const gameContainer = document.createElement('div');
        gameContainer.className = 'game-container';
        
        // Tabuleiro
        const boardContainer = document.createElement('div');
        boardContainer.className = 'game-board';
        boardContainer.appendChild(renderBoard(current));
        
        // Informações do jogo
        const gameInfo = document.createElement('div');
        gameInfo.className = 'game-info';
        
        // Controles
        gameInfo.appendChild(renderControls());
        
        // Histórico
        const historyTitle = document.createElement('h3');
        historyTitle.textContent = 'Histórico de Jogadas';
        gameInfo.appendChild(historyTitle);
        gameInfo.appendChild(renderHistoryButtons());
        
        // Adiciona ao container
        gameContainer.appendChild(boardContainer);
        gameContainer.appendChild(gameInfo);
        gameElement.appendChild(gameContainer);
    }
  })