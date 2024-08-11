/**
 * Created by benyue.liu on 2017/4/17.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Button, Form, message, Input, DatePicker, Spin } from 'antd';
const FormItem = Form.Item;

class SampleItem extends Component {
    constructor(props) {
        super(props);
        this.state = {
            actual: null,
        };
    }

    render() {
        const { feature, index } = this.props;
        const { actual } = this.state;
        if (!feature) {
            return null;
        }
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15 },
        };
        const labelName = `${feature.get('code')}`;
        const fieldName = `dimensionId_${feature.get('id')}`;
        const tolerances = feature.get('tolerances');
        let ut = 1,
            lt = -1,
            us = 1.5,
            ls = -1.5,
            ur = 2,
            lr = -2;
        tolerances &&
            tolerances.forEach((tolerance) => {
                switch (tolerance.code) {
                    case 'RejectLower':
                        lr = tolerance.value;
                        break;
                    case 'RejectUpper':
                        ur = tolerance.value;
                        break;
                    case 'SpecLower':
                        ls = tolerance.value;
                        break;
                    case 'SpecUpper':
                        us = tolerance.value;
                        break;
                    case 'TrendLower':
                        lt = tolerance.value;
                        break;
                    case 'TrendUpper':
                        ut = tolerance.value;
                        break;
                }
            });
        let deviation = null;
        const nominal = feature.get('nominal');
        if (actual != null && nominal != null) {
            deviation = objectUtility.toFixed(actual - nominal, 2);
        }
        let color = webtopUtility.getGreenColor();
        if (deviation != null) {
            if ((deviation >= us && deviation < ur) || (deviation <= ls && deviation > lr)) {
                color = webtopUtility.getYellowColor();
            } else if (deviation >= ur || deviation <= lr) {
                color = webtopUtility.getRedColor();
            }
        }
        return (
            <FormItem {...formItemLayout} label={labelName} key={feature.get('id')}>
                <Input
                    type="number"
                    name={fieldName}
                    step="0.01"
                    style={{ width: 100 }}
                    onChange={this.handleChangeCycleActual.bind(this)}
                    onKeyDown={(e) => this.handleEnter(e, index)}
                />
                <span className="v-record-sample-span deviation" style={{ color: color }}>
                    {deviation}
                </span>
                <span className="v-record-sample-span">{nominal}</span>
            </FormItem>
        );
    }

    componentDidMount() {
        const { feature } = this.props;
        if (feature) {
            const actual = feature.get('actual');
            this.setState({
                actual: actual,
            });
        }
    }

    handleEnter(e, index) {
        e = e || window.event;
        if (e.keyCode === 13) {
            const { onEnter } = this.props;
            onEnter && onEnter(index);
        }
    }

    handleChangeCycleActual(e) {
        this.setState({
            actual: e.target.value,
        });
    }

    shouldComponentUpdate(nextProps, nextState) {
        return this.props.feature != nextProps.feature || this.state.actual != nextState.actual;
    }
}

class SampleRecordingList extends Component {
    render() {
        const { lang, dimensions } = this.props;
        const msgStyle = {
            fontSize: '14px',
            textAlign: 'center',
            marginTop: '40px',
            color: '#999',
            minHeight: 100,
        };
        if (!dimensions) {
            return (
                <div style={msgStyle}>
                    {lang.loading} <Spin />
                </div>
            );
        }
        const dimensionsOfNoFormula = [];
        dimensions.forEach((feature) => {
            if (feature.get('formula')) {
                return null;
            }
            const len = dimensionsOfNoFormula.length;
            dimensionsOfNoFormula.push(<SampleItem feature={feature} key={feature.get('id')} index={len} onEnter={this.handleListenEnter.bind(this)} />);
        });
        return <div>{dimensionsOfNoFormula}</div>;
    }

    handleListenEnter(index) {
        const { onEnter } = this.props;
        onEnter && onEnter(index);
    }
}

export default reduxUtility.connectComponent({
    component: SampleRecordingList,
    stateProps: ['lang'],
    actionProps: [],
});
