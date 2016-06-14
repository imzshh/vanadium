/**
 * Created by Administrator on 2016/6/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Card,Icon} from 'antd';

class Launchpad extends Component {

    render(){
        const {data} = this.props;
        let list = [];
        if(data){
            data.forEach((item,index) => {
                let liOption = <li key={index} className='v-launch-list'>
                    <a href={item.url}>
                        <span className='v-launch-span'>{item.name}</span>
                    </a>
                </li>;
                list.push(liOption);
            });
        }

        return (
            <ul>
                {list}
            </ul>
        )
    }
}

module.exports = Launchpad;