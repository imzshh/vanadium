/**
 * Created by benyue.liu on 2016/5/30.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { addDimensions, editDimensions } from '../apis/dimensionsApi';
import { listMonitoringLevels } from '../apis/monitoringLevelApi';

import ModalControl from './ModalControl';
import MathTypeModal from '../components/MathTypeModal';
import { Button, Row, Col, Form, Input, InputNumber, Select, message, Modal } from 'antd';
const createForm = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;

class FunctionSizeForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            mathTypeVisible: false,
            formula: null,
            argumentsList: [],
            monitoringLevelId: null,
            monitoringLevels: [],
            equation: '',
        };
    }

    render() {
        let { lang, data, partId, isCreateDimension } = this.props;
        let { mathTypeVisible, formula, monitoringLevelId, monitoringLevels, equation } = this.state;
        const { getFieldDecorator } = this.props.form;

        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 16 },
        };
        const formNumLayout = {
            labelCol: { span: 9 },
            wrapperCol: { span: 10 },
        };
        const loopOptions = (monitoringLevels) => {
            const options = [];
            if (!monitoringLevels) {
                return options;
            }
            monitoringLevels.forEach((monitoringLevel) => {
                options.push(
                    <Option key={'' + monitoringLevel.id} value={'' + monitoringLevel.id}>
                        {monitoringLevel.name}
                    </Option>,
                );
            });
            return options;
        };

        const basicInfo = (data, formula) => {
            if (!isCreateDimension) {
                return (
                    <div>
                        <div className="v-form-group">
                            <div className="v-form-group-title">{lang.basicInfo}</div>
                        </div>
                        <FormItem {...formItemLayout} label={lang.monitoringName}>
                            {getFieldDecorator('name', { initialValue: data.name || '' })(<Input type="text" />)}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.formula} required>
                            <Col span="21">{getFieldDecorator('equation', { initialValue: equation })(<Input type="textarea" disabled={true} />)}</Col>
                            <Col span="2" offset="1">
                                <Button type="primary" style={{ height: '28px' }} onClick={this.handleEditFormulas.bind(this)}>
                                    {lang.edit}
                                </Button>
                                <MathTypeModal
                                    mathTypeVisible={mathTypeVisible}
                                    partId={partId}
                                    formula={formula}
                                    onArgumentsList={this.getArgumentsList.bind(this)}
                                    onShowModal={this.handleDisplayMathTypeModal.bind(this)}
                                    onChangeFormula={this.handleFormulaChange.bind(this)}
                                />
                            </Col>
                        </FormItem>
                    </div>
                );
            } else {
                return (
                    <div>
                        <div className="v-form-group">
                            <div className="v-form-group-title">{lang.basicInfo}</div>
                        </div>
                        <FormItem {...formItemLayout} label={lang.monitoringName}>
                            {getFieldDecorator('name', { initialValue: data.name || '' })(<Input type="text" />)}
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.theoreticalValue}>
                            {getFieldDecorator('Nominal', { initialValue: data.Nominal || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                    </div>
                );
            }
        };
        return (
            <Form horizontal>
                {basicInfo(data, formula)}
                <div className="v-form-group">
                    <div className="v-form-group-title">{lang.productionTrendSet}</div>
                </div>
                <Row>
                    <Col span="12">
                        <FormItem {...formNumLayout} label={lang.trendUpperLimit}>
                            {getFieldDecorator('TrendUpper', { initialValue: data.TrendUpper || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.specUpperLimit}>
                            {getFieldDecorator('SpecUpper', { initialValue: data.SpecUpper || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.rejectUpperLimit}>
                            {getFieldDecorator('RejectUpper', { initialValue: data.RejectUpper || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                    </Col>
                    <Col span="12">
                        <FormItem {...formNumLayout} label={lang.trendLowerLimit}>
                            {getFieldDecorator('TrendLower', { initialValue: data.TrendLower || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.specLowerLimit}>
                            {getFieldDecorator('SpecLower', { initialValue: data.SpecLower || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.rejectLowerLimit}>
                            {getFieldDecorator('RejectLower', { initialValue: data.RejectLower || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                    </Col>
                </Row>
                <div className="v-form-group">
                    <div className="v-form-group-title">{lang.technologyTrendSet}</div>
                </div>
                <Row>
                    <Col span="12">
                        <FormItem {...formNumLayout} label={lang.cpUpperLimit}>
                            {getFieldDecorator('CpUpper', { initialValue: data.CpUpper || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.cpkUpperLimit}>
                            {getFieldDecorator('CpkUpper', { initialValue: data.CpkUpper || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.sixUpperLimit}>
                            {getFieldDecorator('SixSigmaUpper', { initialValue: data.SixSigmaUpper || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                    </Col>
                    <Col span="12">
                        <FormItem {...formNumLayout} label={lang.cpLowerLimit}>
                            {getFieldDecorator('CpLower', { initialValue: data.CpLower || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.cpkLowerLimit}>
                            {getFieldDecorator('CpkLower', { initialValue: data.CpkLower || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                        <FormItem {...formNumLayout} label={lang.sixLowerLimit}>
                            {getFieldDecorator('SixSigmaLower', { initialValue: data.SixSigmaLower || '' })(<InputNumber step={0.01} />)}
                        </FormItem>
                    </Col>
                </Row>
                <Row style={{ marginTop: '1em' }}>
                    <FormItem {...formItemLayout} label={lang.monitoringLevel}>
                        <Select
                            onChange={this.handleSelectMonitoringLevelChange.bind(this)}
                            value={monitoringLevelId ? monitoringLevelId + '' : ''}
                            placeholder={lang.monitoringLevel}
                        >
                            {loopOptions(monitoringLevels)}
                        </Select>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.description}>
                        {getFieldDecorator('description', { initialValue: data.description || '' })(<Input type="textarea" rows={4} />)}
                    </FormItem>
                </Row>
                <Row style={{ marginTop: '1em' }} type="flex" justify="end">
                    <Col span="4">
                        <Button type="primary" htmlType="submit" onClick={this.handleSave.bind(this)}>
                            {lang.save}
                        </Button>
                    </Col>
                    <Col span="4">
                        <Button onClick={this.handleCancel.bind(this)}>{lang.cancel}</Button>
                    </Col>
                </Row>
            </Form>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        if (data) {
            this.setState(
                {
                    formula: data.formula,
                },
                () => {
                    this.getEquation(data.formula);
                },
            );
        }
        listMonitoringLevels()
            .then(({ response, body }) => {
                let monitoringLevels = body.monitoringLevels;
                let monitoringLevelId = null;
                monitoringLevels.forEach((monitoringLevel) => {
                    if (monitoringLevel.name == data.monitoringLevel) {
                        monitoringLevelId = monitoringLevel.id;
                    }
                });
                this.setState({
                    monitoringLevels: monitoringLevels,
                    monitoringLevelId: monitoringLevelId,
                });
            })
            .catch((err) => {
                message.error(err.message);
            });
    }

    getEquation(formula) {
        let { model } = this.props;
        let dimensions = null;
        let equation = '';
        if (model) {
            dimensions = model.get('dimensions');
        }
        const dimensionObj = this.getDimensionData(dimensions);
        if (dimensions && formula) {
            equation = formula.equation;
            let parameters = formula.parameters;
            if (parameters && parameters.length) {
                parameters.forEach((parameter) => {
                    let pointId = parameter.pointId;
                    const currentDimension = dimensionObj['dimension_' + pointId];
                    if (currentDimension && equation.indexOf(parameter.name) != -1) {
                        let reg = new RegExp(parameter.name, 'g');
                        equation = equation.replace(reg, currentDimension.name);
                    }
                });
            }
        }
        this.setState({
            equation: equation,
        });
    }

    getDimensionData(dimensions) {
        const dimensionObj = {};
        dimensions &&
            dimensions.forEach((item) => {
                dimensionObj['dimension_' + item.get('id')] = {
                    name: item.get('code'),
                };
            });
        return dimensionObj;
    }

    handleEditFormulas() {
        this.setState({
            mathTypeVisible: true,
        });
    }

    handleDisplayMathTypeModal(visible) {
        this.setState({
            mathTypeVisible: visible,
        });
    }

    handleSelectMonitoringLevelChange(value) {
        this.setState({
            monitoringLevelId: value,
        });
    }

    handleSubmit(obj) {
        let { partId, lang, data, onShowModal, isCreateDimension } = this.props;
        let { formula, monitoringLevelId } = this.state;
        if (!isCreateDimension && !formula) {
            message.error(lang.formulaNotNull);
            return;
        }
        let dimension = {
            modelId: partId,
            code: obj.name,
            name: obj.name,
            description: obj.description,
            formula: formula,
            isFunctional: !isCreateDimension,
            monitoringLevelId: monitoringLevelId,
            tolerances: [
                {
                    dimensionId: 0,
                    code: 'Nominal',
                    name: 'Nominal',
                    value: obj.Nominal,
                },
                {
                    dimensionId: 0,
                    code: 'CpkLower',
                    name: 'CpkLower',
                    value: obj.CpkLower,
                },
                {
                    dimensionId: 0,
                    code: 'CpkUpper',
                    name: 'CpkUpper',
                    value: obj.CpkUpper,
                },
                {
                    dimensionId: 0,
                    code: 'CpLower',
                    name: 'CpLower',
                    value: obj.CpLower,
                },
                {
                    dimensionId: 0,
                    code: 'CpUpper',
                    name: 'CpUpper',
                    value: obj.CpUpper,
                },
                {
                    dimensionId: 0,
                    code: 'RejectLower',
                    name: 'RejectLower',
                    value: obj.RejectLower,
                },
                {
                    dimensionId: 0,
                    code: 'RejectUpper',
                    name: 'RejectUpper',
                    value: obj.RejectUpper,
                },
                {
                    dimensionId: 0,
                    code: 'SpecLower',
                    name: 'SpecLower',
                    value: obj.SpecLower,
                },
                {
                    dimensionId: 0,
                    code: 'SpecUpper',
                    name: 'SpecUpper',
                    value: obj.SpecUpper,
                },
                {
                    dimensionId: 0,
                    code: 'SixSigmaLower',
                    name: 'SixSigmaLower',
                    value: obj.SixSigmaLower,
                },
                {
                    dimensionId: 0,
                    code: 'SixSigmaUpper',
                    name: 'SixSigmaUpper',
                    value: obj.SixSigmaUpper,
                },
                {
                    dimensionId: 0,
                    code: 'TrendLower',
                    name: 'TrendLower',
                    value: obj.TrendLower,
                },
                {
                    dimensionId: 0,
                    code: 'TrendUpper',
                    name: 'TrendUpper',
                    value: obj.TrendUpper,
                },
            ],
        };
        if (data && data.key) {
            dimension.id = data.key;
            editDimensions({ dimension, dimensionId: data.key })
                .then(({ response, body }) => {
                    message.success(lang.editSuccessfully);
                    if (onShowModal) {
                        onShowModal(false);
                    }
                })
                .then(() => {
                    this.props.getModelDetailRequest({ modelId: partId });
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        } else {
            addDimensions({ dimension })
                .then(({ response, body }) => {
                    message.success(lang.addSuccessfully);
                    if (onShowModal) {
                        onShowModal(false);
                    }
                })
                .then(() => {
                    this.props.getModelDetailRequest({ modelId: partId });
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        }
    }

    handleSave() {
        let form = this.props.form;
        form.validateFields((errors, values) => {
            this.handleSubmit(values);
        });
    }

    handleCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleFormulaChange(formula) {
        this.setState(
            {
                formula: formula,
            },
            () => {
                this.getEquation(formula);
            },
        );
    }

    getArgumentsList(list) {
        this.setState({
            argumentsList: list,
        });
    }
}

class FunctionSizeModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            FunctionSizeForm: Form.create()(FunctionSizeForm),
        };
    }

    render() {
        let { lang, functionSizeVisible, feature, setError, getModelDetailRequest, partId, onShowModal, isCreateDimension } = this.props;
        let { FunctionSizeForm } = this.state;
        let model = this.getModel(this.props);

        let title = lang.newFunctionSize;
        if (isCreateDimension) {
            title = lang.createDimension;
        }
        if (feature && feature.key) {
            title = lang.editMonitoringPointMessage;
        }

        return (
            <ModalControl maskClosable={false} title={title} visible={functionSizeVisible} footer={null} onCancel={this.handleFunctionSizCancel.bind(this)}>
                <div className="v-modal-body-padding">
                    <FunctionSizeForm
                        partId={partId}
                        isCreateDimension={isCreateDimension}
                        data={feature}
                        model={model}
                        lang={lang}
                        onShowModal={onShowModal}
                        setError={setError}
                        getModelDetailRequest={getModelDetailRequest}
                    />
                </div>
            </ModalControl>
        );
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.feature != nextProps.feature) {
            this.setState({
                FunctionSizeForm: Form.create()(FunctionSizeForm),
            });
        }
    }

    getModel(props) {
        const { partId, parts } = props;
        if (partId) {
            return parts.getById(partId);
        }
        return null;
    }

    handleFunctionSizCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: FunctionSizeModal,
    stateProps: ['lang', 'appState', 'regions', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
