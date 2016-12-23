/**
 * Created by benyue.liu on 2016/12/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Row,Col} from 'antd';

class PartGrid extends Component {

    render(){
        const {span,gutter,data,align,justify,icon,style,colStyle,isLink} = this.props;
        const colHtml = [];
        if(data && data.length){
            data.forEach(item => {
                colHtml.push(<Col span={span} key={item.id}>
                    {
                        isLink ?
                            <Link to={`/parts/${item.id}`}>
                                <div className="v-part-list" style={colStyle}>
                                    {icon}{item.name}
                                </div>
                            </Link> :
                            <div className="v-part-list" onClick={() => {this.handleClick(item)}} style={colStyle}>
                                {icon}{item.name}
                            </div>
                    }
                </Col>);
            });
        }
        return (
            <Row gutter={gutter || 0} align={align} justify={justify} type="flex" style={style}>
                {colHtml}
            </Row>
        )
    }

    handleClick(item){
        const {onClick} = this.props;
        if(onClick){
            onClick(item);
        }
    }
}

module.exports = PartGrid;