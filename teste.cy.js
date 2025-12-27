describe('Testes do Jogo da Velha - Para meu app.js', () => {
  beforeEach(() => {
    // URL CORRETA para Live Server
    cy.visit('http://127.0.0.1:3000/meu_app/public/index.html');
    // ou: cy.visit('http://127.0.0.1:5500');
  });

  describe('Renderização inicial', () => {
    it('deve renderizar o tabuleiro corretamente', () => {
      cy.contains('h1', 'Jogo da Velha').should('be.visible');
      cy.get('.square').should('have.length', 9);
      cy.get('.square').each(($square) => {
        expect($square.text()).to.equal('');
      });
      cy.contains('.status', 'Próximo jogador: X');
    });

    it('deve renderizar o histórico de jogadas', () => {
      // No MEU código é "Reiniciar Jogo" no início
      cy.contains('button', 'Reiniciar Jogo').should('be.visible');
    });
  });

  describe('Lógica do jogo', () => {
    it('deve alternar entre jogadores X e O', () => {
      cy.get('.square').eq(0).click();
      cy.get('.square').eq(0).should('have.text', 'X');
      cy.contains('.status', 'Próximo jogador: O');
      
      cy.get('.square').eq(1).click();
      cy.get('.square').eq(1).should('have.text', 'O');
      cy.contains('.status', 'Próximo jogador: X');
    });

    it('não deve permitir sobrescrever quadrados preenchidos', () => {
      cy.get('.square').first().click();
      cy.get('.square').first().should('have.text', 'X');
      cy.get('.square').first().click(); // Tenta clicar novamente
      cy.get('.square').first().should('have.text', 'X'); // Continua X
      cy.contains('.status', 'Próximo jogador: O');
    });

    it('deve detectar vitória horizontal', () => {
      const moves = [0, 3, 1, 4, 2];
      moves.forEach((index) => {
        cy.get('.square').eq(index).click();
      });
      
      // NO MEU CÓDIGO: "Vencedor: X"
      cy.contains('.status', 'Vencedor: X');
      
      // Botões ficam desabilitados após vitória
      cy.get('.square').should('be.disabled');
      
      // Tenta clicar (não deve funcionar)
      cy.get('.square').eq(5).click({ force: true });
      cy.get('.square').eq(5).should('have.text', '');
    });

    it('deve detectar vitória vertical', () => {
      const moves = [0, 1, 3, 2, 6];
      moves.forEach((index) => {
        cy.get('.square').eq(index).click();
      });
      cy.contains('.status', 'Vencedor: X');
    });

    it('deve detectar vitória diagonal', () => {
      const moves = [0, 1, 4, 2, 8];
      moves.forEach((index) => {
        cy.get('.square').eq(index).click();
      });
      cy.contains('.status', 'Vencedor: X');
    });

    it('deve detectar empate', () => {
      const moves = [0, 1, 2, 4, 3, 5, 7, 6, 8];
      moves.forEach((index) => {
        cy.get('.square').eq(index).click();
      });
      
      // NO MEU CÓDIGO: "Deu velha! Empate!"
      cy.contains('.status', 'Deu velha! Empate!');
    });
  });

  describe('Histórico de jogadas', () => {
    it('deve atualizar o histórico a cada jogada', () => {
      cy.get('.square').eq(0).click();
      cy.get('.square').eq(1).click();
      
      // Histórico: "Reiniciar Jogo" + jogada #1 + jogada #2
      cy.get('.game-info li').should('have.length', 3);
      cy.contains('li', 'Ir para a jogada #1');
      cy.contains('li', 'Ir para a jogada #2');
    });
    
    it('deve permitir continuar jogando de um ponto anterior', () => {
      const moves = [0, 1, 2];
      moves.forEach((index) => {
        cy.get('.square').eq(index).click();
      });
      
      // Volta para jogada #1
      cy.contains('button', 'Ir para a jogada #1').click();
      
      // Faz jogada diferente
      cy.get('.square').eq(3).click();
      
      cy.get('.game-info li').should('have.length', 3);
      cy.get('.square').eq(2).should('have.text', '');
    });
  });

  describe('Acessibilidade e UX', () => {
    it('deve ter navegação por teclado', () => {
      cy.get('.square').first().focus().type('{enter}');
      cy.get('.square').first().should('have.text', 'X');
    });

    it('deve ter indicação visual do turno atual', () => {
      cy.contains('.status', 'Próximo jogador: X');
      cy.get('.square').eq(0).click();
      cy.contains('.status', 'Próximo jogador: O');
    });

    it('deve destacar a linha vencedora', () => {
      const moves = [0, 3, 1, 4, 2];
      moves.forEach((index) => {
        cy.get('.square').eq(index).click();
      });
      
      // NO MEU CÓDIGO: classe "winning-square"
      cy.get('.square').eq(0).should('have.class', 'winning-square');
      cy.get('.square').eq(1).should('have.class', 'winning-square');
      cy.get('.square').eq(2).should('have.class', 'winning-square');
    });
  });
});