/**
 * Created by benyue.liu on 2016/5/30.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import SelectPointsForm from '../components/SelectPointsForm';
import { Button, Row, Col, Input, message, Modal, Table } from 'antd';

class MathTypeModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            formulaData: null,
            pointsVisible: false,
            rowKey: '',
        };
    }

    render() {
        let { lang, mathTypeVisible, formula } = this.props;
        let { pointsVisible, formulaData } = this.state;
        if (formulaData) {
            formula = formulaData;
        }
        let equation = '';
        if (formula) {
            equation = formula.equation;
        }
        let data = this.getParametersTableData(formula);
        if (data) {
            data.forEach((item, index) => {
                item.key = index;
            });
        }
        let formulaTitle = lang.formulaAs + ':{F1}-{F2}';
        let columns = [
            {
                title: lang.arguments,
                dataIndex: 'name',
                width: 200,
            },
            {
                title: lang.monitoring,
                dataIndex: 'pointName',
                width: 200,
            },
        ];
        const argumentsBtn = {
            width: 60,
        };
        const operationBtn = {
            width: 90,
        };
        const operationBtn2 = {
            width: 95,
        };
        const operationBtn6 = {
            width: 120,
        };
        const rowMarginTop = {
            marginTop: 5,
        };
        const args1 = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10'];
        const args2 = ['F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20'];
        let argsArray = (data) =>
            data.map((item) => {
                let title = '{' + item + '}';
                return (
                    <Col span={2} key={item}>
                        <Button style={argumentsBtn} key={item} onClick={this.handleClickArgs.bind(this, title, item)}>
                            {item}
                        </Button>
                    </Col>
                );
            });
        const operaations1 = ['+', '-', '*', '/', '(', ')'];
        const operaations2 = ['POWER', 'COS', 'ACOS', 'SIN', 'ASIN', 'TAN', 'ATAN'];
        const operaations3 = ['ABS', 'MIN', 'MAX', 'SQR', 'SQRT', 'DEGTORAD', 'RADTODEG'];
        const operaations4 = ['POINTTOLINE', 'POINTTOLINEX', 'POINTTOLINEY', 'POINTTOLINEZ'];
        const operaations5 = ['POINTTOPOINT', 'POINTTOPLANE', 'DEVRANGE', 'STRICTRANGE', 'AXISDISTANCE'];
        let operaationsArray = (data, num) =>
            data.map((item) => {
                let title = item,
                    btnStyle = operationBtn;
                if (num == 3) {
                    title = item + '()';
                } else if (num == 4) {
                    btnStyle = operationBtn2;
                } else if (num == 6) {
                    if (item == 'POINTTOLINE' || item == 'POINTTOLINEX' || item == 'POINTTOLINEY' || item == 'POINTTOLINEZ') {
                        title = item + '({F1}, {F2}, {F3}, {F4}, {F5}, {F6}, {F7}, {F8}, {F9})';
                    } else if (item == 'POINTTOPOINT') {
                        title = item + '({F1}, {F2}, {F3}, {F4}, {F5}, {F6})';
                    } else if (item == 'POINTTOPLANE') {
                        title = item + '({F1}, {F2}, {F3}, {F4}, {F5}, {F6}, {F7}, {F8}, {F9}, {F10}, {F11}, {F12})';
                    } else if (item == 'AXISDISTANCE') {
                        title = item + '({F1}, {F2})';
                    } else {
                        title = item + '({F1}, {F2}, {F3}, {F4})';
                    }
                    btnStyle = operationBtn6;
                }
                return (
                    <Col span={3} key={item}>
                        <Button style={btnStyle} key={item} onClick={this.handleClickOperations.bind(this, title)}>
                            {item}
                        </Button>
                    </Col>
                );
            });
        let tableParams = {
            dataSource: [],
            columns: columns,
        };
        if (data && data.length) {
            tableParams = {
                dataSource: data,
                columns: columns,
                scroll: { y: 200 },
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                title={lang.mathType}
                visible={mathTypeVisible}
                width={700}
                onOk={this.handleOk.bind(this)}
                onCancel={this.handleCancel.bind(this)}
            >
                <div className="v-modal-body-padding">
                    <div className="v-form-group">
                        <div className="v-form-group-title">{formulaTitle}</div>
                    </div>
                    <Row>
                        <Input type="textarea" value={equation} onChange={this.handleInputChange.bind(this)} />
                    </Row>
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.arguments}</div>
                    </div>
                    <Row type="flex" justify="space-around" align="middle">
                        {argsArray(args1)}
                    </Row>
                    <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                        {argsArray(args2)}
                    </Row>
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.operation}</div>
                    </div>
                    <Row type="flex" justify="space-around" align="middle">
                        {operaationsArray(operaations1, 4)}
                    </Row>
                    <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                        {operaationsArray(operaations2, 3)}
                    </Row>
                    <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                        {operaationsArray(operaations3, 3)}
                    </Row>
                    <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                        {operaationsArray(operaations4, 6)}
                    </Row>
                    <Row type="flex" justify="space-around" align="middle" style={rowMarginTop}>
                        {operaationsArray(operaations5, 6)}
                    </Row>
                    <div className="v-form-group">
                        <div className="v-form-group-title">{lang.argumentsBinding}</div>
                    </div>
                    <Table
                        {...tableParams}
                        size="middle"
                        onRowClick={this.handleGetRowData.bind(this)}
                        bordered={true}
                        pagination={false}
                        style={{ height: 240 }}
                    />
                    <SelectPointsForm
                        partId={this.props.partId}
                        visible={pointsVisible}
                        type="radio"
                        onCancel={this.handleDisplayPointsModal.bind(this)}
                        onSelect={this.handleGetPoint.bind(this)}
                    />
                </div>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { formula } = this.props;
        this.setState({
            formulaData: formula,
        });
    }

    componentWillReceiveProps(nextProps) {
        let modelId = nextProps.partId;
        if (modelId) {
            let { parts } = nextProps;
            const model = parts.getById(modelId);
            if (model) {
                const dimensions = model.get('dimensions');
                if (!dimensions) {
                    this.props.getModelDetailRequest({ modelId });
                }
            }
        }
    }

    getModel() {
        const { partId, parts } = this.props;
        if (!partId || !parts) {
            return null;
        }
        return parts.getById(partId);
    }

    getParametersTableData(formula) {
        let model = this.getModel();
        let dimensions = null;
        let dataSource = [];
        if (model) {
            dimensions = model.get('dimensions');
        }
        if (dimensions && formula) {
            const dimensionObj = this.getDimensionData(dimensions);
            let parameters = formula.parameters;
            if (parameters && parameters.length) {
                parameters.forEach((parameter) => {
                    let pointId = parameter.pointId;
                    let obj = {
                        name: parameter.name,
                        pointName: '',
                        id: '',
                    };
                    const currentPoint = dimensionObj['dimension_' + pointId];
                    if (currentPoint) {
                        obj.pointName = currentPoint.featureName;
                        obj.id = currentPoint.id;
                    }
                    dataSource.push(obj);
                });
            }
        }
        return dataSource;
    }

    getDimensionData(dimensions) {
        const dimensionObj = {};
        dimensions &&
            dimensions.forEach((dimension) => {
                let id = dimension.get('id');
                let featureName = dimension.get('code');
                dimensionObj['dimension_' + id] = {
                    featureName: featureName,
                    id: id,
                };
            });
        return dimensionObj;
    }

    handleClickArgs(text, value, e) {
        let { formulaData } = this.state;
        let array = [];
        let equation = '';
        if (formulaData) {
            array = [].concat(formulaData.parameters);
            equation = formulaData.equation;
        }

        equation = equation + text;

        for (var i = 1; i < 21; i++) {
            var varName = '{F' + i + '}';
            var parName = 'F' + i + '';
            if (equation.indexOf(varName) != -1) {
                let isExit = this.arrayIsElement(array, parName);
                if (!isExit) {
                    let obj = {
                        name: parName,
                        pointId: '',
                    };
                    array.push(obj);
                }
            }
        }
        this.setState({
            formulaData: {
                equation: equation,
                parameters: array,
            },
        });
    }

    arrayIsElement(array, ele) {
        let isExit = false;
        array.forEach((item) => {
            if (item.name == ele) {
                isExit = true;
            }
        });
        return isExit;
    }

    handleGetRowData(rowdata) {
        this.setState({
            pointsVisible: true,
            rowKey: rowdata.name,
        });
    }

    handleDisplayPointsModal() {
        this.setState({
            pointsVisible: false,
        });
    }

    handleGetPoint(keys, rows) {
        if (!rows) {
            return;
        }
        let { formulaData } = this.state;
        let equation = '';
        let array = [];
        if (formulaData) {
            equation = formulaData.equation;
            array = [].concat(formulaData.parameters);
        }
        let { rowKey } = this.state;
        array.forEach((item) => {
            if (item.name == rowKey) {
                item.pointId = rows[0] && rows[0].id;
            }
        });

        this.setState({
            pointsVisible: false,
            formulaData: {
                equation: equation,
                parameters: array,
            },
        });
    }

    handleClickOperations(text, e) {
        let { formulaData } = this.state;
        let equation = '';
        let parameters = [];
        let array = [];
        if (formulaData) {
            equation = formulaData.equation;
            parameters = formulaData.parameters;
            array = [].concat(formulaData.parameters);
        }

        equation = equation + text;

        for (var i = 1; i < 21; i++) {
            var varName = '{F' + i + '}';
            var parName = 'F' + i + '';
            if (equation.indexOf(varName) != -1) {
                let isExit = this.arrayIsElement(array, parName);
                if (!isExit) {
                    let obj = {
                        name: parName,
                        pointId: '',
                    };
                    array.push(obj);
                }
            }
        }

        this.setState({
            formulaData: {
                equation: equation,
                parameters: array,
            },
        });
    }

    handleInputChange(e) {
        let { formulaData } = this.state;
        if (!formulaData) {
            return;
        }
        let array = [];
        if (formulaData) {
            array = [].concat(formulaData.parameters);
        }
        let value = e.target.value;
        array.forEach((item, index) => {
            if (value.indexOf(item.name) == -1) {
                array.splice(index, 1);
            }
        });
        this.setState({
            formulaData: {
                equation: value,
                parameters: array,
            },
        });
    }

    handleOk() {
        let { lang, onShowModal, onChangeFormula } = this.props;
        let { formulaData } = this.state;
        let isBindPoint = true;
        if (formulaData) {
            let parameters = formulaData.parameters;
            if (parameters) {
                parameters.forEach((item) => {
                    if (!item.pointId) {
                        message.error('"' + item.name + '"' + lang.argumentsNoBindPoint);
                        isBindPoint = false;
                        return null;
                    }
                });
            }
        }

        if (isBindPoint) {
            if (onChangeFormula) {
                onChangeFormula(formulaData);
            }
            if (onShowModal) {
                onShowModal(false);
            }
        }
    }

    handleCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: MathTypeModal,
    stateProps: ['lang', 'appState', 'regions', 'parts'],
    actionProps: ['getModelDetailRequest'],
});
