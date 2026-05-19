import CreateChatGrupoModal from '../components/CreateChatGrupoModal';
import ChatConversationView from '../components/ChatConversationView';
import ChatSidebar from '../components/ChatSidebar';
import useChat from '../hooks/useChat';

export default function ChatPage() {
  const chat = useChat();

  if (chat.loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky-500 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Conectando al chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-7rem)] rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-navy-900 transition-colors">
      <ChatSidebar
        me={chat.me}
        contacts={chat.contacts}
        selectedId={chat.selected?.id || null}
        showMobileContacts={chat.showMobileContacts}
        searchText={chat.searchText}
        searchResults={chat.searchResults}
        onCreateGroup={chat.openCreateGroup}
        onSearchChange={chat.handleSearchChange}
        onClearSearch={chat.clearSearch}
        onSelectContact={chat.selectContact}
        onStartNewChat={chat.startNewChat}
        getAvatarColor={chat.getAvatarColor}
        getInitials={chat.getInitials}
        formatDate={chat.formatDate}
        isOnline={chat.isOnline}
      />

      {chat.showCreateGroup && (
        <CreateChatGrupoModal
          onClose={chat.closeCreateGroup}
          onSuccess={chat.handleGroupCreated}
        />
      )}

      <ChatConversationView
        selected={chat.selected}
        me={chat.me}
        messages={chat.messages}
        messageGroups={chat.messageGroups}
        typingInfo={chat.typingInfo}
        showTyping={chat.showTyping}
        showMobileContacts={chat.showMobileContacts}
        showEmojiPicker={chat.showEmojiPicker}
        emojiFavorites={chat.emojiFavorites}
        emojiRecents={chat.emojiRecents}
        inputText={chat.inputText}
        textareaRef={chat.textareaRef}
        chatEndRef={chat.chatEndRef}
        formatTime={chat.formatTime}
        formatDate={chat.formatDate}
        getInitials={chat.getInitials}
        isOnline={chat.isOnline}
        onBack={chat.handleBackToContacts}
        onToggleEmojiPicker={chat.toggleEmojiPicker}
        onEmojiInsert={chat.handleEmojiInsert}
        onInputChange={chat.handleInputChange}
        onKeyDown={chat.handleKeyDown}
        onSendMessage={chat.handleSendMessage}
        handleTyping={chat.handleTyping}
      />
    </div>
  );
}