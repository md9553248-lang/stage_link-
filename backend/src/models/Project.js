const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Project extends Model {}

Project.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    technologies: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    date: { type: DataTypes.DATEONLY, allowNull: true },
    githubUrl: { type: DataTypes.STRING, allowNull: true },
    demoUrl: { type: DataTypes.STRING, allowNull: true },
    imageUrl: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, modelName: "Project", tableName: "projects" }
);

module.exports = Project;
