/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Radio, message } from 'antd';

const RadioGroup = Radio.Group;

class StatisticTypeSettingCard extends Component {
    render() {
        const { lang, data } = this.props;
        let value = 'average';
        if (data && data.chartType) {
            value = data.chartType;
        }
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };
        return (
            <Card title={lang.statisticType}>
                <RadioGroup value={value} onChange={this.handleChartTypeChanged.bind(this)}>
                    <Radio style={radioStyle} key="average" value="Average">
                        {lang.average}
                    </Radio>
                    <Radio style={radioStyle} key="range" value="Range">
                        {lang.range}
                    </Radio>
                    <Radio style={radioStyle} key="sigma" value="Sigma">
                        {lang.sigma}
                    </Radio>
                    <Radio style={radioStyle} key="6sigma" value="SixSigma">
                        {lang.sixSigma}
                    </Radio>
                    <Radio style={radioStyle} key="cp" value="CP">
                        {lang.cpValue}
                    </Radio>
                    <Radio style={radioStyle} key="pp" value="PP">
                        {lang.ppValue}
                    </Radio>
                    <Radio style={radioStyle} key="cpk" value="CPK">
                        {lang.cpkValue}
                    </Radio>
                    <Radio style={radioStyle} key="ppk" value="PPK">
                        {lang.ppkValue}
                    </Radio>
                    <Radio style={radioStyle} key="spec" value="SPEC">
                        {lang.percentageOfPass}
                    </Radio>
                </RadioGroup>
            </Card>
        );
    }

    handleChartTypeChanged(e) {
        if (this.props.onChange) {
            this.props.onChange(e);
        }
    }
}

export default reduxUtility.connectComponent({
    component: StatisticTypeSettingCard,
    stateProps: ['lang'],
    actionProps: [],
});
