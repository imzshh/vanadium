/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Radio, message } from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class QueryTypeCard extends Component {
    render() {
        const { lang, data } = this.props;
        let value = 'cycle';
        if (data && data.reportGroupType) {
            value = data.reportGroupType;
        }
        let disabled = false;
        if (data && data.regionDisabled) {
            disabled = data.regionDisabled;
        }
        return (
            <Card title={lang.selectQueryType}>
                <div className="v-text-center">
                    <RadioGroup onChange={this.handleQueryTypeChanged.bind(this)} value={value}>
                        <RadioButton key="cycle" value="cycle">
                            {lang.sample}
                        </RadioButton>
                        <RadioButton key="region" value="region">
                            {lang.region}
                        </RadioButton>
                        <RadioButton key="period" value="period">
                            {lang.time}{' '}
                        </RadioButton>
                    </RadioGroup>
                </div>
            </Card>
        );
    }

    handleQueryTypeChanged(e) {
        if (this.props.onChange) {
            this.props.onChange(e);
        }
    }
}

export default reduxUtility.connectComponent({
    component: QueryTypeCard,
    stateProps: ['lang'],
    actionProps: [],
});
