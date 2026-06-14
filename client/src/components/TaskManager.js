import React, { useEffect, useState } from "react";
import CardItem from "../components/CardItem";
import { HiArrowRight, HiDotsVertical } from "react-icons/hi";
import { DragDropContext, Droppable } from "react-beautiful-dnd";
import { BoardData } from "../lib/board-data";
import Cookies from "js-cookie";
import axios from "axios";

const isCancelled = false;

function callmethod(obj) {
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newItem = {
        id: obj[key]["id"],
        priority: obj[key]["priority"],
        title: obj[key]["title"],
        category: obj[key]["category"],
        imageUrl: obj[key]["imageurl"],
        description: obj[key]["description"],
      };

      if (obj[key]["todoName"] === "newly created") {
        addItemToBoard("Newly Created", newItem);
      } else if (obj[key]["todoName"] === "in progress") {
        addItemToBoard("In Progress", newItem);
      } else if (obj[key]["todoName"] === "completed") {
        addItemToBoard("Completed", newItem);
      }
    }
  }
}

function addItemToBoard(boardName, newItem) {
  const board = BoardData.find((board) => board.name === boardName);
  if (board) {
    board.items.push(newItem);
  } else {
    console.error(`Board with name '${boardName}' not found.`);
  }
}

const TaskManager = () => {
  const email = Cookies.get("user_email");
  const [ready, setReady] = useState(false);
  const [boardData, setBoardData] = useState(BoardData);
  const [todoData, setTodoData] = useState();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchTodoData = async () => {
      try {
        const response = await axios.post(
          "http://localhost:8000/api/v1/getalltodo",
          { email }
        );
        if (response.status === 200 && isMounted) {
          setTodoData(response.data.todos);
          callmethod(response.data.todos);
        }
      } catch (error) {
        console.error("Error fetching categories:", error.message);
      }
    };
    fetchTodoData();
    return () => {
      isMounted = false;
    };
  }, [email]);

  const onDragEnd = (re) => {
    if (!re.destination) return;

    const sourceIndex = parseInt(re.source.droppableId);
    const destIndex = parseInt(re.destination.droppableId);

    const newBoardData = Array.from(boardData);
    const [dragItem] = newBoardData[sourceIndex].items.splice(re.source.index, 1);
    newBoardData[destIndex].items.splice(re.destination.index, 0, dragItem);

    setBoardData(newBoardData);
  };

  return (
    <div className="p-5 flex flex-col h-screen">
      <div>
        <div className="flex justify-between py-4">
          <h4 className="text-3xl font-bold text-gray-600">Manage Your Task</h4>
          <button
            type="button"
            className="text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:bg-gradient-to-l font-medium rounded-lg text-sm px-3 py-1 text-center me-2 mb-2 flex justify-center items-center gap-2"
            // onClick={saveProgress}
          >
            Save Your Progress <HiArrowRight />
          </button>
        </div>
      </div>

      {ready && (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-3 gap-5 my-5">
            {boardData.map((board, bIndex) => (
              <div key={board.name}>
                <Droppable droppableId={bIndex.toString()}>
                  {(provided, snapshot) => (
                    <div {...provided.droppableProps} ref={provided.innerRef}>
                      <div
                        className={`bg-gray-100 rounded-md shadow-md
                          flex flex-col relative overflow-hidden
                          ${snapshot.isDraggingOver && "bg-green-100"}`}
                      >
                        <span
                          className="w-full h-1 bg-gradient-to-r from-gray-700 to-gray-200
                          absolute inset-x-0 top-0"
                        ></span>
                        <h4 className="p-3 flex justify-between items-center mb-2">
                          <span className="text-2xl text-gray-600">{board.name}</span>
                          <HiDotsVertical className="w-5 h-5 text-gray-500" />
                        </h4>

                        <div
                          className="overflow-y-auto overflow-x-hidden h-auto"
                          style={{ maxHeight: "calc(100vh - 290px)" }}
                        >
                          {board.items.length > 0 &&
                            board.items.map((item, iIndex) => (
                              <CardItem key={item.id} data={item} index={iIndex} />
                            ))}
                          {provided.placeholder}
                        </div>
                        <div className="flex justify-center items-center my-3 space-x-2 text-lg"></div>
                      </div>
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}
    </div>
  );
};

export default TaskManager;
