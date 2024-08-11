/**
 * Created by Administrator on 2016-6-29.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Radio, message } from 'antd';

const RadioGroup = Radio.Group;

class SortTypeSettingCard extends Component {
    render() {
        const { lang, data } = this.props;
        let value = true;
        if (data) {
            value = data.orderByDesc;
        }
        return (
            <Card title={lang.sortType}>
                <RadioGroup value={value} onChange={this.handleOrderChanged.bind(this)}>
                    <Radio key="asc" value={false}>
                        {lang.asc}
                    </Radio>
                    <Radio key="desc" value={true}>
                        {lang.desc}
                    </Radio>
                </RadioGroup>
            </Card>
        );
    }

    handleOrderChanged(e) {
        if (this.props.onChange) {
            this.props.onChange(e);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SortTypeSettingCard,
    stateProps: ['lang'],
    actionProps: [],
});
